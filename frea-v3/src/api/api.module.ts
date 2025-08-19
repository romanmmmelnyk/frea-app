import { Module } from '@nestjs/common';
import * as services from '../shared/services';
import * as controllers from './controllers';
import { AiService } from '../ai/ai.service';
import { PropertyPricesService } from '../property-prices/property-prices.service';
import { PropertyPricesModule } from '../property-prices/property-prices.module';
@Module({
  imports: [PropertyPricesModule],
  controllers: Object.values(controllers),
  providers: [...Object.values(services), AiService],
})
export class ApiModule {}
