import { Module } from '@nestjs/common';
import { CrimeService } from './crime.service';
import { CrimeScheduler } from './crime.scheduler';
import { CrimeUpdateCommand } from './cli/crime-update.command';

@Module({
  providers: [CrimeService, CrimeScheduler, CrimeUpdateCommand],
})
export class CrimeModule {}
