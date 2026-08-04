import { Module } from '@nestjs/common';
import { ShopLocationService } from './shop-location.service';
import { ShopLocationController } from './shop-location.controller';
import { shopLocationProviders } from './shop-location.providers';
import { DatabaseModule } from 'common/lib/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [ShopLocationController],
  providers: [ShopLocationService, ...shopLocationProviders],
  exports: [ShopLocationService],
})
export class ShopLocationModule {}
