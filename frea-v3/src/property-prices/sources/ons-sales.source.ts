import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class OnsSalePriceSource {
  private readonly SOURCE_NAME = 'ONS Sale Price';
  private readonly API_URL = 'https://example.com/api/sale-prices'; // 🔁 Replace with real URL

  async fetchSalePrices(): Promise<
    Record<string, { average: number; updatedAt: string; source: string }>
  > {
    // Replace with real API logic or file parsing
    const { data } = await axios.get(this.API_URL);

    const results: Record<
      string,
      { average: number; updatedAt: string; source: string }
    > = {};

    for (const entry of data) {
      const postcode = entry.postcode;
      const average = entry.averagePrice;
      const updatedAt = entry.updatedAt || new Date().toISOString();

      if (postcode && average) {
        results[postcode] = {
          average,
          updatedAt,
          source: this.SOURCE_NAME,
        };
      }
    }

    return results;
  }
}
