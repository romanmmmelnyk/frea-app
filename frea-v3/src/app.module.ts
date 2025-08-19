import { Module } from '@nestjs/common';
import { ApiModule } from './api/api.module';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { CrimeModule } from './crime/crime.module';
import { AiModule } from './ai/ai.module';
import { PropertyPricesModule } from './property-prices/property-prices.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ApiModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    CrimeModule,
    AiModule,
    PropertyPricesModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
