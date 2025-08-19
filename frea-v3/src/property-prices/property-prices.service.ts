// src/property-prices/property-prices.service.ts

import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { OnsRentSource } from './sources/ons-rent.source';
import { OnsSalePriceSource } from './sources/ons-sales.source';
import {
  getLondonBoroughFromPostcode,
  isLondonPostcode,
  LondonBoroughData,
} from '../shared/data/london-boroughs';

@Injectable()
export class PropertyPricesService {
  private readonly logger = new Logger(PropertyPricesService.name);
  private readonly saveDir = path.join(
    __dirname,
    '..',
    '..',
    'data',
    'property-prices',
  );

  constructor(
    private readonly onsRentSource: OnsRentSource,
    private readonly onsSalePriceSource: OnsSalePriceSource,
  ) {}

  async updatePrices() {
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const filename = `property-prices-${month}.json`;

    this.logger.log('🔄 Fetching rent data from ONS...');
    const rentData = await this.onsRentSource.fetchRentAverages();

    this.logger.log('🔄 Fetching sale price data from ONS...');
    const salePriceData = await this.onsSalePriceSource.fetchSalePrices();

    const combinedData = {};
    for (const [postcode, entry] of Object.entries(rentData)) {
      const rent: any = {};
      for (const type of ['all', 'room', 'studio'] as const) {
        const rentEntry = entry.rent[type];
        if (rentEntry) {
          rent[type] = {
            average: rentEntry.average,
            updatedAt: rentEntry.updatedAt,
            source: rentEntry.source,
          };
        }
      }
      if (Object.keys(rent).length > 0) {
        combinedData[postcode] = { rent };
        const saleEntry = salePriceData[postcode];
        if (saleEntry) {
          combinedData[postcode].sale = {
            average: saleEntry.average,
            updatedAt: saleEntry.updatedAt,
            source: saleEntry.source,
          };
        }
      }
    }

    fs.mkdirSync(this.saveDir, { recursive: true });
    const savePath = path.join(this.saveDir, filename);
    fs.writeFileSync(savePath, JSON.stringify(combinedData, null, 2));

    this.logger.log(`✅ Saved rent and sale price data to ${savePath}`);
  }

  getPricesByCity(city: string) {
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const filename = `property-prices-${month}.json`;
    const filePath = path.join(
      __dirname,
      '..',
      '..',
      'data',
      'property-prices',
      filename,
    );

    if (!fs.existsSync(filePath)) {
      this.logger.error(`❌ File not found: ${filePath}`);
      throw new Error(`Rent data file not found for ${month}`);
    }

    const rawData = fs.readFileSync(filePath, 'utf-8');
    const allData = JSON.parse(rawData);

    const matchKey = Object.keys(allData).find((key) =>
      key.toLowerCase().includes(city.toLowerCase()),
    );

    if (!matchKey) {
      this.logger.warn(`⚠️ No rent data found matching city name: ${city}`);
      return null;
    }

    return allData[matchKey];
  }

  // New method: Get prices by postcode with London borough support
  getPricesByPostcode(postcode: string, city: string) {
    // Check if this is a London postcode
    if (isLondonPostcode(postcode)) {
      const boroughData = getLondonBoroughFromPostcode(postcode);
      if (boroughData) {
        this.logger.log(
          `🏛️ London borough data found for ${postcode}: ${boroughData.borough}`,
        );
        return {
          area: boroughData.borough,
          rent: boroughData.rent,
          source: 'london_borough',
          granularity: 'borough',
          confidence: boroughData.confidence,
          description: boroughData.description,
        };
      }
    }

    // Fall back to city-level data for non-London or unmapped postcodes
    this.logger.log(`🏙️ Using city-level data for ${postcode} in ${city}`);
    const cityData = this.getPricesByCity(city);
    if (cityData) {
      return {
        area: city,
        rent: cityData.rent,
        source: 'ons_city',
        granularity: 'city',
      };
    }

    return null;
  }

  // Enhanced method that tries postcode first, then city
  async getPricesByLocation(postcode: string, city: string) {
    console.log(
      `\x1b[36m💰 Prices: Fetching prices for ${postcode} in ${city}\x1b[0m`,
    );

    // Try postcode-specific data first (London boroughs)
    const postcodeData = this.getPricesByPostcode(postcode, city);
    if (postcodeData) {
      console.log(
        `\x1b[36m💰 Prices: Completed - ${postcodeData.area} area, ${postcodeData.source} source\x1b[0m`,
      );
      return postcodeData;
    }

    // Fall back to city-level data
    const cityData = this.getPricesByCity(city);
    if (cityData) {
      const result = {
        area: city,
        rent: cityData.rent,
        source: 'ons_city',
        granularity: 'city',
      };
      console.log(
        `\x1b[36m💰 Prices: Completed - ${result.area} area, ${result.source} source\x1b[0m`,
      );
      return result;
    }

    this.logger.warn(
      `⚠️ No property price data found for ${postcode} or ${city}`,
    );
    console.log(`\x1b[36m💰 Prices: Completed - No data found\x1b[0m`);
    return null;
  }
}
