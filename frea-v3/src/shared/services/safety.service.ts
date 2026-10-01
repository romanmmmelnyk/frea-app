import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import {
  CrimeDataResponse,
  PoliceUkCrimeResponse,
  FallbackResult,
} from '../interfaces/crime.interfaces';

@Injectable()
export class SafetyService {
  private readonly logger = new Logger(SafetyService.name);
  private readonly POLICE_UK_BASE_URL = 'https://data.police.uk/api';
  private crimeCache = new Map<
    string,
    { data: CrimeDataResponse; timestamp: number }
  >();
  private readonly CACHE_TTL = 30 * 24 * 60 * 60 * 1000;

  async getSafetyEstimate(
    lat: number,
    lon: number,
    city?: string,
  ): Promise<CrimeDataResponse> {
    if (city && city !== 'London') {
      console.log(
        `\x1b[33m🚨 Safety: Skipping crime data for non-London city: ${city}\x1b[0m`,
      );
      return {
        monthUsed: 'N/A',
        latestAvailableMonth: 'N/A',
        totalCrimes: 0,
        byType: [],
        highlights: {
          bicycle_theft: 0,
          vehicle_crime: 0,
          burglary: 0,
          robbery: 0,
          violent_crime: 0,
        },
        riskLevel: 'Low',
        confidence: 0,
        cached: false,
        notes: [
          `Crime data not available for ${city} - Police.uk API only covers UK`,
        ],
      };
    }

    console.log(
      `\x1b[33m🚨 Safety: Fetching crime data for London coordinates\x1b[0m`,
    );
    const result = await this.getCrimeSnapshot(lat, lon);
    console.log(
      `\x1b[33m🚨 Safety: Completed - ${result.totalCrimes} crimes, ${result.riskLevel} risk\x1b[0m`,
    );
    return result;
  }

  async getCrimeSnapshot(
    lat: number,
    lng: number,
    month?: string,
  ): Promise<CrimeDataResponse> {
    try {
      const cellLat = Math.round(lat * 1000) / 1000;
      const cellLng = Math.round(lng * 1000) / 1000;

      const latestAvailableMonth = await this.getLatestAvailableMonth();

      let monthUsed = month;
      if (!monthUsed || monthUsed > latestAvailableMonth) {
        monthUsed = latestAvailableMonth;
      }

      const cachedResult = await this.getCachedCrimeData(
        cellLat,
        cellLng,
        monthUsed,
      );
      if (cachedResult) {
        this.logger.log(
          `Cache hit for cell: ${cellLat}, ${cellLng}, month: ${monthUsed}`,
        );
        return {
          ...cachedResult,
          cached: true,
        };
      }

      this.logger.log(
        `Cache miss for cell: ${cellLat}, ${cellLng}, month: ${monthUsed}`,
      );

      const fallbackResult = await this.fetchCrimeDataWithFallback(
        lat,
        lng,
        monthUsed,
      );

      monthUsed = fallbackResult.monthUsed;

      const processedData = this.processCrimeData(fallbackResult.crimeData);

      const riskLevel = this.calculateRiskLevel(processedData.totalCrimes);

      const confidence = this.calculateConfidence(
        monthUsed,
        latestAvailableMonth,
        fallbackResult.backoffHappened,
      );

      await this.saveToCache(cellLat, cellLng, monthUsed, {
        monthUsed,
        latestAvailableMonth,
        ...processedData,
        riskLevel,
        confidence,
        cached: false,
        notes: fallbackResult.notes,
      });

      return {
        monthUsed,
        latestAvailableMonth,
        ...processedData,
        riskLevel,
        confidence,
        cached: false,
        notes: fallbackResult.notes,
      };
    } catch (error) {
      this.logger.error(
        `Error getting crime snapshot for coordinates: ${lat}, ${lng}, month: ${month}`,
        error,
      );
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Failed to fetch crime data',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private async getLatestAvailableMonth(): Promise<string> {
    try {
      const response = await fetch(
        `${this.POLICE_UK_BASE_URL}/crimes-street/dates`,
      );
      if (!response.ok) {
        throw new Error(`Police.uk API error: ${response.status}`);
      }

      const datesResponse = await response.json();
      if (!datesResponse || !Array.isArray(datesResponse)) {
        throw new Error('Invalid response format from Police.uk API');
      }

      const dates: string[] = datesResponse.map((item: any) => {
        if (typeof item === 'string') {
          return item;
        } else if (item && typeof item === 'object' && item.date) {
          return item.date;
        } else {
          throw new Error('Invalid date format in Police.uk API response');
        }
      });

      if (dates.length === 0) {
        throw new Error('No dates available from Police.uk API');
      }

      dates.sort();

      const latestDate = dates[dates.length - 1];
      this.logger.log(
        `Latest available month from Police.uk API: ${latestDate}`,
      );

      return latestDate;
    } catch (error) {
      this.logger.error('Error fetching latest available month', error);
      return '2024-12';
    }
  }

  private async fetchCrimeDataWithFallback(
    lat: number,
    lng: number,
    month: string,
  ): Promise<FallbackResult> {
    const notes: string[] = [];
    const backoffHappened = false;
    const monthUsed = month;

    try {
      let crimeData = await this.fetchFromPoliceUk(lat, lng, month);

      if (crimeData && crimeData.length > 0) {
        notes.push('Point query successful');
        return { crimeData, backoffHappened, monthUsed, notes };
      }

      notes.push('Point query returned no data, trying polygon fallback');

      try {
        crimeData = await this.fetchFromPoliceUkWithPolygon(lat, lng, month);

        if (crimeData && crimeData.length > 0) {
          notes.push('Polygon fallback successful');
          return { crimeData, backoffHappened, monthUsed, notes };
        }
      } catch (polyError) {
        this.logger.warn(
          'Polygon fallback failed, trying month backoff',
          polyError,
        );
        notes.push('Polygon fallback failed');
      }

      notes.push(
        'Skipping month backoff for performance - returning empty result',
      );
      return { crimeData: [], backoffHappened, monthUsed, notes };
    } catch (error) {
      this.logger.error('Fallback strategies failed', error);
      throw error;
    }
  }

  private async fetchFromPoliceUk(
    lat: number,
    lng: number,
    month: string,
  ): Promise<PoliceUkCrimeResponse[]> {
    try {
      const url = `${this.POLICE_UK_BASE_URL}/crimes-street/all-crime?lat=${lat}&lng=${lng}&date=${month}`;

      const response = await fetch(url);
      if (!response.ok) {
        if (response.status === 204) {
          return [];
        }
        throw new Error(`Police.uk API error: ${response.status}`);
      }

      const data: PoliceUkCrimeResponse[] = await response.json();
      if (!data) {
        throw new Error('Invalid response from Police.uk API');
      }

      this.logger.log(
        `Fetched ${data.length} crimes from Police.uk API (point) for month ${month}`,
      );

      return data;
    } catch (error) {
      this.logger.error('Error fetching from Police.uk API (point)', error);
      throw error;
    }
  }

  private async fetchFromPoliceUkWithPolygon(
    lat: number,
    lng: number,
    month: string,
  ): Promise<PoliceUkCrimeResponse[]> {
    try {
      const dLat = 0.002;
      const dLng = 0.002;

      const poly = `${lat - dLat},${lng - dLng}:${lat - dLat},${lng + dLng}:${lat + dLat},${lng + dLng}:${lat + dLat},${lng - dLng}:${lat - dLng}:${lat - dLng}`;

      const url = `${this.POLICE_UK_BASE_URL}/crimes-street/all-crime?poly=${poly}&date=${month}`;

      const response = await fetch(url);
      if (!response.ok) {
        if (response.status === 204) {
          return [];
        }
        throw new Error(`Police.uk API error: ${response.status}`);
      }

      const data: PoliceUkCrimeResponse[] = await response.json();
      if (!data) {
        throw new Error('Invalid response from Police.uk API');
      }

      this.logger.log(
        `Fetched ${data.length} crimes from Police.uk API (polygon) for month ${month}`,
      );

      return data;
    } catch (error) {
      this.logger.error('Error fetching from Police.uk API (polygon)', error);
      throw error;
    }
  }

  private processCrimeData(crimes: PoliceUkCrimeResponse[]): {
    totalCrimes: number;
    byType: { type: string; count: number }[];
    highlights: {
      bicycle_theft: number;
      vehicle_crime: number;
      burglary: number;
      robbery: number;
      violent_crime: number;
    };
  } {
    const crimeCounts = new Map<string, number>();

    crimes.forEach((crime) => {
      const category = crime.category;
      crimeCounts.set(category, (crimeCounts.get(category) || 0) + 1);
    });

    const byType = Array.from(crimeCounts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);

    const totalCrimes = crimes.length;

    const highlights = {
      bicycle_theft: crimeCounts.get('bicycle-theft') || 0,
      vehicle_crime: crimeCounts.get('vehicle-crime') || 0,
      burglary: crimeCounts.get('burglary') || 0,
      robbery: crimeCounts.get('robbery') || 0,
      violent_crime: crimeCounts.get('violent-crime') || 0,
    };

    return {
      totalCrimes,
      byType,
      highlights,
    };
  }

  private calculateRiskLevel(totalCrimes: number): 'Low' | 'Medium' | 'High' {
    if (totalCrimes < 25) return 'Low';
    if (totalCrimes <= 80) return 'Medium';
    return 'High';
  }

  private calculateConfidence(
    monthUsed: string,
    latestAvailableMonth: string,
    backoffHappened: boolean,
  ): number {
    let confidence = 0.6;

    if (monthUsed === latestAvailableMonth) {
      confidence += 0.2;
    }

    if (backoffHappened) {
      confidence -= 0.1;
    }

    return Math.round(Math.max(0, Math.min(1, confidence)) * 100) / 100;
  }

  private async getCachedCrimeData(
    cellLat: number,
    cellLng: number,
    month: string,
  ): Promise<CrimeDataResponse | null> {
    try {
      const cacheKey = `${cellLat}_${cellLng}_${month}`;
      const cached = this.crimeCache.get(cacheKey);

      if (!cached) {
        return null;
      }

      const now = Date.now();
      if (now - cached.timestamp > this.CACHE_TTL) {
        this.crimeCache.delete(cacheKey);
        return null;
      }

      return cached.data;
    } catch (error) {
      this.logger.error('Error retrieving cached crime data', error);
      return null;
    }
  }

  private async saveToCache(
    cellLat: number,
    cellLng: number,
    month: string,
    data: CrimeDataResponse,
  ): Promise<void> {
    try {
      const cacheKey = `${cellLat}_${cellLng}_${month}`;
      this.crimeCache.set(cacheKey, {
        data,
        timestamp: Date.now(),
      });
      this.logger.log(
        `Crime data cached successfully for cell: ${cellLat}, ${cellLng}, month: ${month}`,
      );
    } catch (error) {
      this.logger.error('Error saving crime data to cache', error);
    }
  }
}
