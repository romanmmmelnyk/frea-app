import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as dayjs from 'dayjs';

@Injectable()
export class CrimeService {
  private readonly baseUrl = 'https://data.police.uk/api';

  async fetchCityAverages(
    lat: number,
    lon: number,
  ): Promise<Record<string, number>> {
    const radius = 0.07;
    const months = Array.from({ length: 6 }, (_, i) =>
      dayjs()
        .subtract(i + 4, 'month')
        .format('YYYY-MM'),
    );

    const poly = [
      [lat - radius, lon - radius],
      [lat - radius, lon + radius],
      [lat + radius, lon + radius],
      [lat + radius, lon - radius],
    ]
      .map(([la, lo]) => `${la},${lo}`)
      .join(':');

    const polyRequests = months.map((date) =>
      axios
        .get(`${this.baseUrl}/crimes-street/all-crime`, {
          params: { poly, date },
        })
        .then((res) => res.data)
        .catch(() => []),
    );

    let crimes = (await Promise.all(polyRequests)).flat();

    const isLondon =
      lat >= 51.49 && lat <= 51.52 && lon >= -0.15 && lon <= -0.11;

    if (crimes.length === 0 && isLondon) {
      console.warn(
        '🔁 Polygon returned 0 results for London, using fallback to force=metropolitan',
      );
      const forceRequests = months.map((date) =>
        axios
          .get(`${this.baseUrl}/crimes-no-location`, {
            params: { category: 'all-crime', force: 'metropolitan', date },
          })
          .then((res) => res.data)
          .catch((err) => {
            console.error('Force API error:', err.message);
            return [];
          }),
      );
      crimes = (await Promise.all(forceRequests)).flat();
      console.log('📊 Force-based fallback returned', crimes.length, 'crimes');
    }

    if (crimes.length === 0) {
      console.warn(
        '⚠ No crime data returned. Police API may not have published recent months yet.',
      );
    }

    return crimes.length > 0 ? this.calculateAverages(crimes) : {};
  }
  calculateAverages(crimes: any[]): Record<string, number> {
    const grouped: Record<string, number> = {};
    for (const crime of crimes) {
      const category = crime.category || 'unknown';
      grouped[category] = (grouped[category] || 0) + 1;
    }
    for (const key in grouped) {
      grouped[key] = +(grouped[key] / 6).toFixed(2);
    }
    return grouped;
  }
}
