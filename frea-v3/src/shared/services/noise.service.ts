import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as turf from '@turf/turf';
import axios from 'axios';

@Injectable()
export class NoiseService implements OnModuleInit {
  private defraGeoJson: any;

  async onModuleInit() {
    await this.loadDefraData();
  }

  private async loadDefraData() {
    const filePath = path.join(
      process.cwd(),
      'data/noise/Environmental_Noise_Directive_END_Noise_Mapping_Agglomerations_England_Round_2.json',
    );
    console.log('📥 Loading DEFRA noise data from:', filePath);

    try {
      const raw = await fs.readFile(filePath, 'utf8');
      this.defraGeoJson = JSON.parse(raw);
      console.log('✅ DEFRA noise data loaded');
    } catch (error) {
      console.error('❌ Failed to load DEFRA noise data:', error.message);
    }
  }

  private getDefraNoiseScore(
    lat: number,
    lon: number,
  ): { number: number | null; level: string } {
    if (!this.defraGeoJson) return { number: null, level: 'Unknown' };

    const point = turf.point([lon, lat]);

    for (const feature of this.defraGeoJson.features) {
      if (turf.booleanPointInPolygon(point, feature)) {
        const lden = Number(
          feature.properties?.Lden ??
            feature.properties?.ldenv ??
            feature.properties?.noiseLevel ??
            null,
        );

        if (!lden || isNaN(lden)) return { number: null, level: 'Unknown' };

        let level = 'Quiet';
        if (lden >= 75) level = 'Very Loud';
        else if (lden >= 65) level = 'Loud';
        else if (lden >= 55) level = 'Moderate';

        return { number: lden, level };
      }
    }

    return { number: null, level: 'Unknown' };
  }

  private async estimateNoiseFallback(
    lat: number,
    lon: number,
  ): Promise<{ number: number; level: string }> {
    const query = `
      [out:json];
      (
        way(around:300, ${lat}, ${lon})[highway~"motorway|trunk|primary"];
        way(around:500, ${lat}, ${lon})[railway=rail];
        node(around:1000, ${lat}, ${lon})[aeroway=aerodrome];
      );
      out body;
    `;

    try {
      const response = await axios.post(
        'https://overpass-api.de/api/interpreter',
        `data=${encodeURIComponent(query)}`,
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
      );

      const count = response.data.elements?.length || 0;

      if (count > 120) return { number: 75, level: 'Very Loud' };
      if (count > 60) return { number: 65, level: 'Loud' };
      if (count > 30) return { number: 55, level: 'Moderate' };
      return { number: 40, level: 'Quiet' };
    } catch (err) {
      console.error('❌ Overpass API error:', err.message);
      return { number: 40, level: 'Unknown' };
    }
  }

  public async getNoiseLevel(
    lat: number,
    lon: number,
  ): Promise<{ noise: { number: number; level: string } }> {
    const defra = this.getDefraNoiseScore(lat, lon);

    if (defra.number !== null) {
      return { noise: { number: defra.number, level: defra.level } };
    }

    const fallback = await this.estimateNoiseFallback(lat, lon);
    return { noise: fallback };
  }
}
