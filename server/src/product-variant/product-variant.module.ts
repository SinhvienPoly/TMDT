import { Module } from '@nestjs/common';

import { ProductVariantController } from './product-variant.controller';
import { productVariantProviders } from './product-variant.providers';
import { ProductVariantService } from './product-variant.service';
import { productProviders } from 'products/products.providers';
import { DatabaseModule } from 'common/lib/database.module';
import { ProductsModule } from 'products/products.module';
import { databaseProviders } from 'common/lib/database.providers';

@Module({
  imports: [DatabaseModule, ProductsModule],
  controllers: [ProductVariantController],
  providers: [
    ProductVariantService,
    ...productVariantProviders,
    ...productProviders,
    ...databaseProviders,
  ],
  exports: [ProductVariantService],
})
export class ProductVariantModule {}
