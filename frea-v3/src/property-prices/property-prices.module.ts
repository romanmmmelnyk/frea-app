import { Module } from '@nestjs/common';
import { PropertyPricesService } from './property-prices.service';
import { OnsRentSource } from './sources/ons-rent.source';
import { OnsSalePriceSource } from './sources/ons-sales.source';

@Module({
  controllers: [],
  exports: [PropertyPricesService],
  providers: [PropertyPricesService, OnsRentSource, OnsSalePriceSource],
})
export class PropertyPricesModule {}
