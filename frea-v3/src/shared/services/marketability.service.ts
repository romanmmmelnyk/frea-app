import { Injectable } from '@nestjs/common';

export interface MarketabilityScore {
  overall: number; // 0-100
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  breakdown: {
    education: { score: number; details: string[] };
    transport: { score: number; details: string[] };
    location: { score: number; details: string[] };
    safety: { score: number; details: string[] };
    market: { score: number; details: string[] };
  };
  summary: string;
  recommendations: string[];
  marketability: 'Excellent' | 'Good' | 'Average' | 'Below Average' | 'Poor';
}

@Injectable()
export class MarketabilityService {
  calculateMarketabilityScore(data: any): MarketabilityScore {
    console.log(
      `\x1b[1m\x1b[35m🏠 Calculating marketability score for property\x1b[0m`,
    );

    // Calculate individual scores
    const educationScore = this.calculateEducationScore(data.nearbyplaces);
    const transportScore = this.calculateTransportScore(
      data.transport,
      data.location?.city,
    );
    const locationScore = this.calculateLocationScore(
      data.location,
      data.prices,
    );
    const safetyScore = this.calculateSafetyScore(data.safety);
    const marketScore = this.calculateMarketScore(data.prices, data.location);

    // Calculate weighted overall score
    const overall = Math.round(
      educationScore.score * 0.25 +
        transportScore.score * 0.25 +
        locationScore.score * 0.2 +
        safetyScore.score * 0.15 +
        marketScore.score * 0.15,
    );

    // Determine grade and marketability
    const grade = this.getGrade(overall);
    const marketability = this.getMarketability(overall);

    // Generate summary and recommendations
    const summary = this.generateSummary(overall, grade, marketability);
    const recommendations = this.generateRecommendations({
      education: educationScore,
      transport: transportScore,
      location: locationScore,
      safety: safetyScore,
      market: marketScore,
    });

    const result: MarketabilityScore = {
      overall,
      grade,
      breakdown: {
        education: educationScore,
        transport: transportScore,
        location: locationScore,
        safety: safetyScore,
        market: marketScore,
      },
      summary,
      recommendations,
      marketability,
    };

    console.log(
      `\x1b[1m\x1b[35m🏠 Marketability Score: ${overall}/100 (${grade}) - ${marketability}\x1b[0m`,
    );
    return result;
  }

  // 🏫 Education Score (25%)
  private calculateEducationScore(places: any): {
    score: number;
    details: string[];
  } {
    if (!places || !places.schools) {
      return { score: 0, details: ['No education data available'] };
    }

    let score = 0;
    const details: string[] = [];

    // School quality and proximity
    const schools = places.schools || [];
    const universities = places.universities || [];

    if (schools.length > 0) {
      const avgSchoolRating =
        schools.reduce(
          (sum: number, school: any) => sum + (school.rating || 0),
          0,
        ) / schools.length;
      const avgSchoolDistance =
        schools.reduce(
          (sum: number, school: any) => sum + (school.distance || 0),
          0,
        ) / schools.length;

      // Rating score (0-40 points)
      if (avgSchoolRating >= 4.5) score += 40;
      else if (avgSchoolRating >= 4.0) score += 30;
      else if (avgSchoolRating >= 3.5) score += 20;
      else if (avgSchoolRating >= 3.0) score += 10;

      // Proximity score (0-30 points)
      if (avgSchoolDistance <= 500) score += 30;
      else if (avgSchoolDistance <= 1000) score += 20;
      else if (avgSchoolDistance <= 1500) score += 10;

      details.push(
        `${schools.length} schools within ${Math.round(avgSchoolDistance)}m (avg rating: ${avgSchoolRating.toFixed(1)})`,
      );
    }

    // University access (0-30 points)
    if (universities.length > 0) {
      const avgUniDistance =
        universities.reduce(
          (sum: number, uni: any) => sum + (uni.distance || 0),
          0,
        ) / universities.length;

      if (avgUniDistance <= 2000) score += 30;
      else if (avgUniDistance <= 3000) score += 20;
      else if (avgUniDistance <= 5000) score += 10;

      details.push(
        `${universities.length} universities within ${Math.round(avgUniDistance)}m`,
      );
    }

    return { score: Math.min(score, 100), details };
  }

  // 🚇 Transport Score (25%)
  private calculateTransportScore(
    transport: any,
    city: string,
  ): { score: number; details: string[] } {
    if (!transport) {
      return { score: 0, details: ['No transport data available'] };
    }

    let score = 0;
    const details: string[] = [];

    if (city === 'London' && transport.nearestTubeStations) {
      // London-specific scoring
      const tubeStations = transport.nearestTubeStations;
      const busStops = transport.nearestBusStops || [];

      // Tube station proximity (0-40 points)
      if (tubeStations.length > 0) {
        const avgTubeDistance =
          tubeStations.reduce(
            (sum: number, station: any) => sum + (station.distance || 0),
            0,
          ) / tubeStations.length;

        if (avgTubeDistance <= 500) score += 40;
        else if (avgTubeDistance <= 1000) score += 30;
        else if (avgTubeDistance <= 1500) score += 20;
        else if (avgTubeDistance <= 2000) score += 10;

        details.push(
          `${tubeStations.length} tube stations within ${Math.round(avgTubeDistance)}m`,
        );
      }

      // Bus connectivity (0-30 points)
      if (busStops.length >= 5) score += 30;
      else if (busStops.length >= 3) score += 20;
      else if (busStops.length >= 1) score += 10;

      details.push(`${busStops.length} bus stops nearby`);

      // Journey times to center (0-30 points)
      const hasJourneyTimes = tubeStations.some(
        (station: any) =>
          station.destinations && station.destinations.length > 0,
      );
      if (hasJourneyTimes) {
        score += 30;
        details.push('Fast connections to central London');
      }
    } else {
      // Non-London cities
      const stations = transport.stations || [];
      const busStops = transport.busStops || [];

      // Station proximity (0-50 points)
      if (stations.length > 0) {
        const avgStationDistance =
          stations.reduce(
            (sum: number, station: any) => sum + (station.distance || 0),
            0,
          ) / stations.length;

        if (avgStationDistance <= 800) score += 50;
        else if (avgStationDistance <= 1500) score += 35;
        else if (avgStationDistance <= 2500) score += 20;
        else if (avgStationDistance <= 4000) score += 10;

        details.push(
          `${stations.length} transport stations within ${Math.round(avgStationDistance)}m`,
        );
      }

      // Bus connectivity (0-50 points)
      if (busStops.length >= 8) score += 50;
      else if (busStops.length >= 5) score += 35;
      else if (busStops.length >= 3) score += 20;
      else if (busStops.length >= 1) score += 10;

      details.push(`${busStops.length} bus stops nearby`);
    }

    return { score: Math.min(score, 100), details };
  }

  // 🏛️ Location Score (20%)
  private calculateLocationScore(
    location: any,
    prices: any,
  ): { score: number; details: string[] } {
    let score = 0;
    const details: string[] = [];

    // Borough prestige (London only)
    if (location?.city === 'London' && prices?.area) {
      const boroughScore = this.getBoroughScore(prices.area);
      score += boroughScore;
      details.push(
        `${prices.area} borough: ${this.getBoroughDescription(prices.area)}`,
      );
    }

    // City status
    const cityScore = this.getCityScore(location?.city);
    score += cityScore;
    details.push(
      `${location?.city || 'Unknown city'} status: ${this.getCityDescription(location?.city)}`,
    );

    // Area development potential
    if (prices?.source === 'london_borough') {
      score += 20; // London boroughs have good development potential
      details.push('High development potential in London borough');
    } else if (prices?.source === 'ons_city') {
      score += 15; // Major cities have good potential
      details.push('Good development potential in major city');
    } else {
      score += 10; // Other areas
      details.push('Standard development potential');
    }

    return { score: Math.min(score, 100), details };
  }

  // 🚨 Safety Score (15%)
  private calculateSafetyScore(safety: any): {
    score: number;
    details: string[];
  } {
    if (!safety || safety.totalCrimes === undefined) {
      return { score: 50, details: ['Limited safety data available'] };
    }

    let score = 0;
    const details: string[] = [];

    const totalCrimes = safety.totalCrimes;
    const riskLevel = safety.riskLevel || 'Medium';

    // Crime rate scoring (0-60 points)
    if (totalCrimes === 0) {
      score += 60;
      details.push('No reported crimes - excellent safety');
    } else if (totalCrimes <= 10) {
      score += 50;
      details.push('Very low crime rate - very safe area');
    } else if (totalCrimes <= 25) {
      score += 40;
      details.push('Low crime rate - safe area');
    } else if (totalCrimes <= 50) {
      score += 30;
      details.push('Moderate crime rate - reasonably safe');
    } else if (totalCrimes <= 100) {
      score += 20;
      details.push('Higher crime rate - some safety concerns');
    } else {
      score += 10;
      details.push('High crime rate - safety concerns');
    }

    // Risk level adjustment (0-40 points)
    if (riskLevel === 'Low') score += 40;
    else if (riskLevel === 'Medium') score += 25;
    else if (riskLevel === 'High') score += 10;

    details.push(`Risk level: ${riskLevel}`);

    return { score: Math.min(score, 100), details };
  }

  // 💰 Market Score (15%)
  private calculateMarketScore(
    prices: any,
    location: any,
  ): { score: number; details: string[] } {
    if (!prices) {
      return { score: 50, details: ['No market data available'] };
    }

    let score = 0;
    const details: string[] = [];

    // Data source quality
    if (prices.source === 'london_borough') {
      score += 30;
      details.push('High-quality London borough data');
    } else if (prices.source === 'ons_city') {
      score += 25;
      details.push('Reliable ONS city data');
    } else {
      score += 15;
      details.push('Basic market data available');
    }

    // Price competitiveness (estimated)
    if (prices.rent?.all?.average) {
      const avgRent = prices.rent.all.average;
      if (avgRent >= 2000) {
        score += 40; // Premium market
        details.push('Premium rental market - high demand');
      } else if (avgRent >= 1500) {
        score += 35; // Mid-high market
        details.push('Strong rental market - good demand');
      } else if (avgRent >= 1000) {
        score += 30; // Mid market
        details.push('Stable rental market - steady demand');
      } else {
        score += 25; // Lower market
        details.push('Affordable rental market - broad appeal');
      }
    }

    // Market stability
    if (prices.granularity === 'borough') {
      score += 30;
      details.push('Borough-level precision - stable market');
    } else if (prices.granularity === 'city') {
      score += 25;
      details.push('City-level data - good market stability');
    } else {
      score += 20;
      details.push('Basic market information');
    }

    return { score: Math.min(score, 100), details };
  }

  // 🏆 Helper methods
  private getGrade(
    score: number,
  ): 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F' {
    if (score >= 95) return 'A+';
    if (score >= 90) return 'A';
    if (score >= 85) return 'B+';
    if (score >= 80) return 'B';
    if (score >= 75) return 'C+';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  private getMarketability(
    score: number,
  ): 'Excellent' | 'Good' | 'Average' | 'Below Average' | 'Poor' {
    if (score >= 85) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 65) return 'Average';
    if (score >= 55) return 'Below Average';
    return 'Poor';
  }

  private getBoroughScore(borough: string): number {
    const boroughScores: Record<string, number> = {
      Westminster: 40,
      'Kensington and Chelsea': 40,
      Camden: 35,
      Islington: 35,
      Hackney: 30,
      'Tower Hamlets': 30,
      Southwark: 30,
      Lambeth: 30,
      Wandsworth: 30,
      'Hammersmith and Fulham': 30,
      Merton: 25,
      Barnet: 25,
      Haringey: 25,
      Enfield: 20,
      Brent: 20,
      'Waltham Forest': 20,
      Newham: 20,
      Redbridge: 20,
    };
    return boroughScores[borough] || 20;
  }

  private getBoroughDescription(borough: string): string {
    const descriptions: Record<string, string> = {
      Westminster: 'Premium central location',
      'Kensington and Chelsea': 'Affluent residential area',
      Camden: 'Trendy cultural district',
      Islington: 'Popular with professionals',
      Hackney: 'Up-and-coming area',
      'Tower Hamlets': 'Developing financial district',
      Southwark: 'Riverside regeneration',
      Lambeth: 'Diverse residential area',
      Wandsworth: 'Family-friendly riverside',
      'Hammersmith and Fulham': 'Well-connected residential',
      Merton: 'Suburban family area',
      Barnet: 'Suburban residential',
      Haringey: 'Diverse developing area',
      Enfield: 'Outer suburban area',
      Brent: 'Multi-cultural area',
      'Waltham Forest': 'Upcoming east London',
      Newham: 'Olympic legacy area',
      Redbridge: 'Outer suburban area',
    };
    return descriptions[borough] || 'Standard London area';
  }

  private getCityScore(city: string): number {
    const cityScores: Record<string, number> = {
      London: 40,
      Manchester: 35,
      Birmingham: 35,
      Leeds: 30,
      Liverpool: 30,
      Newcastle: 30,
      Sheffield: 25,
      Glasgow: 30,
      Edinburgh: 35,
      Cardiff: 25,
      Bristol: 30,
      Leicester: 20,
      Nottingham: 20,
      Southampton: 20,
      Portsmouth: 20,
      Brighton: 25,
      Bournemouth: 20,
      Reading: 25,
      Oxford: 30,
      Cambridge: 30,
    };
    return cityScores[city] || 15;
  }

  private getCityDescription(city: string): string {
    const descriptions: Record<string, string> = {
      London: 'Global financial capital',
      Manchester: 'Major northern hub',
      Birmingham: "England's second city",
      Leeds: 'Northern business center',
      Liverpool: 'Historic port city',
      Newcastle: 'Northern cultural hub',
      Sheffield: 'Steel city reinvented',
      Glasgow: "Scotland's largest city",
      Edinburgh: 'Historic Scottish capital',
      Cardiff: 'Welsh capital city',
      Bristol: 'Southwest hub',
      Leicester: 'Midlands city',
      Nottingham: 'Robin Hood city',
      Southampton: 'South coast port',
      Portsmouth: 'Naval heritage city',
      Brighton: 'Seaside resort',
      Bournemouth: 'Coastal town',
      Reading: 'Thames Valley hub',
      Oxford: 'University city',
      Cambridge: 'University city',
    };
    return descriptions[city] || 'Standard city';
  }

  private generateSummary(
    score: number,
    grade: string,
    marketability: string,
  ): string {
    if (score >= 85) {
      return `This property has excellent marketability (${grade}) and will be very easy to sell or rent. The location offers premium amenities, excellent transport links, and strong market demand.`;
    } else if (score >= 75) {
      return `This property has good marketability (${grade}) and should be relatively easy to sell or rent. The area provides good amenities and transport options with solid market fundamentals.`;
    } else if (score >= 65) {
      return `This property has average marketability (${grade}) and may take moderate time to sell or rent. The location offers standard amenities with some areas for improvement.`;
    } else if (score >= 55) {
      return `This property has below-average marketability (${grade}) and may take longer to sell or rent. Consider improvements to increase appeal.`;
    } else {
      return `This property has poor marketability (${grade}) and will be challenging to sell or rent. Significant improvements or price adjustments may be needed.`;
    }
  }

  private generateRecommendations(breakdown: any): string[] {
    const recommendations: string[] = [];

    // Education recommendations
    if (breakdown.education.score < 60) {
      recommendations.push(
        'Consider highlighting nearby universities or colleges if schools are limited',
      );
    }

    // Transport recommendations
    if (breakdown.transport.score < 60) {
      recommendations.push(
        'Emphasize walking/cycling routes or car accessibility',
      );
    }

    // Location recommendations
    if (breakdown.location.score < 60) {
      recommendations.push(
        'Highlight area regeneration plans or upcoming developments',
      );
    }

    // Safety recommendations
    if (breakdown.safety.score < 60) {
      recommendations.push(
        'Focus on security features and community initiatives',
      );
    }

    // Market recommendations
    if (breakdown.market.score < 60) {
      recommendations.push(
        'Consider competitive pricing and marketing strategies',
      );
    }

    // General recommendations
    if (breakdown.overall < 70) {
      recommendations.push(
        'Professional photography and staging could improve marketability',
      );
      recommendations.push(
        'Consider minor renovations to increase property appeal',
      );
    }

    return recommendations.length > 0
      ? recommendations
      : ['Property is well-positioned for the market'];
  }
}

