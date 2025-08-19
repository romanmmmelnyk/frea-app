import { Inject, Injectable } from '@nestjs/common';
import { SafetyService } from './safety.service';
import { TransportService } from './transport.service';
import { NoiseService } from './noise.service';
import { NearbyPlacesService } from './nearby-places.service';
import { PropertyPricesService } from '../../property-prices/property-prices.service';
import { CrimeDataResponse } from '../interfaces/crime.interfaces';
import { MarketabilityService } from './marketability.service';
import { InvestmentService } from './investment.service';

@Injectable()
export class EstimateService {
  @Inject() public safetyService: SafetyService;
  @Inject() public transportService: TransportService;
  @Inject() public noiseService: NoiseService;
  @Inject() public nearbyPlacesService: NearbyPlacesService;
  @Inject() public pricesService: PropertyPricesService;
  @Inject() public marketabilityService: MarketabilityService;
  @Inject() public investmentService: InvestmentService;

  // 🚀 OPTIMIZATION: Add simple in-memory cache for estimate data
  private estimateCache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache

  async parseData(location): Promise<{
    generatedAt: string;
    location: {
      street: string;
      postcode: string;
      city: string;
      country: string;
      coordinates: {
        lat: number;
        lon: number;
      };
    };
    data: {
      safety: CrimeDataResponse;
      transport: any;
      noise: any;
      nearbyplaces: any;
      prices: any;
      marketability: any;
      investment: any;
    };
  }> {
    // 🚀 OPTIMIZATION: Check cache first
    const cacheKey = `${location.lat.toFixed(3)}_${location.lon.toFixed(3)}_${location.postcode}`;
    const cached = this.estimateCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data;
    }

    // 🚀 OPTIMIZATION: All services already use Promise.all for parallel execution
    console.log(
      `\x1b[1m\x1b[36m🔍 Processing estimate for: ${location.city} (${location.postcode})\x1b[0m`,
    );
    console.log(
      `\x1b[33m📍 Coordinates: ${location.lat.toFixed(6)}, ${location.lon.toFixed(6)}\x1b[0m`,
    );
    console.log(`\x1b[90m⏱️  Starting parallel service calls...\x1b[0m`);

    const startTime = Date.now();

    const [safety, transport, noise, nearbyplaces, prices] = await Promise.all([
      this.safetyService.getSafetyEstimate(
        location.lat,
        location.lon,
        location.city,
      ),
      this.transportService.getTransportInfo(
        location.lat,
        location.lon,
        location.city,
      ),
      this.noiseService.getNoiseLevel(location.lat, location.lon),
      this.nearbyPlacesService.searchNearbyPlaces(
        location.lat,
        location.lon,
        location.city,
      ),
      this.pricesService.getPricesByLocation(location.postcode, location.city),
    ]);

    // 🏠 Calculate marketability score
    const marketability = this.marketabilityService.calculateMarketabilityScore(
      {
        nearbyplaces,
        transport,
        location: { city: location.city },
        safety,
        prices,
      },
    );

    // 💰 Calculate investment returns
    const investment = this.investmentService.calculateInvestmentReturns(
      this.estimatePurchasePrice(prices),
      this.estimateMonthlyRent(prices),
      prices?.area || 'unknown',
      location.city,
      this.determinePropertyType(prices),
    );

    const endTime = Date.now();
    const processingTime = endTime - startTime;

    // 🚀 OPTIMIZATION: Log service completion checklist
    console.log(
      `\x1b[1m\x1b[32m✅ All services completed in ${processingTime}ms\x1b[0m`,
    );
    console.log(`\x1b[90m📋 Service Checklist:\x1b[0m`);
    console.log(
      `   🚨 Safety: ${safety ? '✅' : '❌'} ${safety?.totalCrimes || 0} crimes, ${safety?.riskLevel || 'N/A'} risk`,
    );

    // Handle transport data with proper type checking
    const transportStatus = transport ? '✅' : '❌';
    let transportDetails = 'Not available';
    if (
      transport &&
      typeof transport === 'object' &&
      'nearestTubeStations' in transport
    ) {
      transportDetails = `${transport.nearestTubeStations?.length || 0} tube stations, ${transport.nearestBusStops?.length || 0} bus stops`;
    } else if (
      transport &&
      typeof transport === 'object' &&
      'data' in transport
    ) {
      transportDetails = transport.data;
    }
    console.log(`   🚇 Transport: ${transportStatus} ${transportDetails}`);

    console.log(
      `   🔊 Noise: ${noise ? '✅' : '❌'} ${noise?.noise?.level || 'N/A'} level`,
    );
    console.log(
      `   🏫 Places: ${nearbyplaces ? '✅' : '❌'} ${nearbyplaces?.schools?.length || 0} schools, ${nearbyplaces?.groceries?.length || 0} stores`,
    );
    console.log(
      `   💰 Prices: ${prices ? '✅' : '❌'} ${prices?.area || 'N/A'} area, ${prices?.source || 'N/A'} source`,
    );
    console.log(
      `   🏠 Marketability: ${marketability ? '✅' : '❌'} ${marketability?.overall || 0}/100 (${marketability?.grade || 'N/A'}) - ${marketability?.marketability || 'N/A'}`,
    );
    console.log(
      `   💰 Investment: ${investment ? '✅' : '❌'} ${investment?.netYield || 0}% net yield, ${investment?.recommendation || 'N/A'} recommendation`,
    );
    console.log(`\x1b[90m🏁 Estimate processing complete\x1b[0m`);

    const result = {
      generatedAt: new Date().toISOString(),
      location: {
        street: location.street,
        postcode: location.postcode,
        city: location.city,
        country: location.country,
        coordinates: {
          lat: location.lat,
          lon: location.lon,
        },
      },
      data: {
        safety,
        transport,
        noise,
        nearbyplaces,
        prices,
        marketability,
        investment,
      },
    };

    // 🚀 OPTIMIZATION: Cache the result
    this.estimateCache.set(cacheKey, {
      data: result,
      timestamp: Date.now(),
    });

    return result;
  }

  // 💰 Helper methods for investment calculations
  private estimatePurchasePrice(prices: any): number {
    if (!prices) return 0;

    // Use average rent to estimate purchase price (typical UK yield ratios)
    if (prices.rent?.all?.average) {
      const monthlyRent = prices.rent.all.average;
      const annualRent = monthlyRent * 12;

      // Estimate purchase price based on typical yield ratios
      if (prices.source === 'london_borough') {
        // London typically has 3-4% yields
        return annualRent / 0.035; // 3.5% yield
      } else if (prices.source === 'ons_city') {
        // Regional cities typically have 5-6% yields
        return annualRent / 0.055; // 5.5% yield
      } else {
        // Default to 5% yield
        return annualRent / 0.05;
      }
    }

    return 0;
  }

  private estimateMonthlyRent(prices: any): number {
    if (!prices) return 0;

    // Use actual rent data if available
    if (prices.rent?.all?.average) {
      return prices.rent.all.average;
    }

    return 0;
  }

  private determinePropertyType(prices: any): string {
    if (!prices) return 'unknown';

    // Determine property type based on available data
    if (prices.rent?.room?.average) return 'room';
    if (prices.rent?.studio?.average) return 'studio';
    if (prices.rent?.all?.average) return 'flat/house';

    return 'unknown';
  }
}
