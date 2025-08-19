import { Command, CommandRunner } from 'nest-commander';
import { Injectable } from '@nestjs/common';
import { CrimeScheduler } from '../crime.scheduler';

@Injectable()
@Command({
  name: 'update-crime-data',
  description: 'Manually update crime data and write it to file',
})
export class CrimeUpdateCommand extends CommandRunner {
  constructor(private readonly crimeScheduler: CrimeScheduler) {
    super();
  }

  async run(): Promise<void> {
    console.log('Manual crime data update started...');
    try {
      await this.crimeScheduler.handleCityCrimeUpdate();
    } catch (error) {
      console.log(error);
    } finally {
      console.log('✅ Crime data update complete');
      process.exit(0);
    }
  }
}
