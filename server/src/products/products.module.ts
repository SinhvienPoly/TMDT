import { Module } from '@nestjs/common';

import { databaseProviders } from 'common/lib/database.providers';
import { DatabaseModule } from 'common/lib/database.module';
import { ProductsController } from './products.controller';
import { productProviders } from './products.providers';
import { ProductsService } from './products.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ProductsController],
  providers: [ProductsService, ...productProviders, ...databaseProviders],
  exports: [ProductsService],
})
export class ProductsModule {}
