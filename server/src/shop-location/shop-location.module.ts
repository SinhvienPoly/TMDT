import { Module } from '@nestjs/common';
import { ShopLocationService } from './shop-location.service';
import { ShopLocationController } from './shop-location.controller';

@Module({
  controllers: [ShopLocationController],
  providers: [ShopLocationService],
})
export class ShopLocationModule {}
