import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as fs from 'fs';
import * as path from 'path';
import { CrimeService } from './crime.service';
import { CITY_CENTERS } from './city-crime.config';

@Injectable()
export class CrimeScheduler {
  private readonly logger = new Logger(CrimeScheduler.name);
  private readonly outputDir = path.join(
    __dirname,
    '..',
    '..',
    'data',
    'averages',
  );

  constructor(private readonly crimeService: CrimeService) {}

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
  async handleCityCrimeUpdate() {
    console.log('Starting monthly crime average fetch...');

    for (const [city, { lat, lon }] of Object.entries(CITY_CENTERS)) {
      try {
        const data = await this.crimeService.fetchCityAverages(lat, lon);

        if (Object.keys(data).length === 0) {
          console.warn(`No data received for ${city}, skipping file write.`);
          continue;
        }

        const filePath = path.join(
          this.outputDir,
          `${city.toLowerCase()}-crime-averages.json`,
        );
        fs.mkdirSync(this.outputDir, { recursive: true });
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

        console.log(`Updated averages for ${city} saved to ${filePath}`);
      } catch (err) {
        console.error(`Failed to fetch/save data for ${city}`, err);
      }
    }
  }
}
