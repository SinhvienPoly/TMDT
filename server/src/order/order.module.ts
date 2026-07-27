import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import {
  orderItemProviders,
  orderPaymentProviders,
  orderProviders,
  orderShippingProviders,
  orderStatusHistoryProviders,
} from './order.providers';
import { productProviders } from 'products/products.providers';
import { productVariantProviders } from 'product-variant/product-variant.providers';
import { databaseProviders } from 'common/lib/database.providers';
import { DatabaseModule } from 'common/lib/database.module';
import { ProductsModule } from 'products/products.module';
import { ProductVariantModule } from 'product-variant/product-variant.module';

@Module({
  imports: [DatabaseModule, ProductsModule, ProductVariantModule],
  controllers: [OrderController],
  providers: [
    OrderService,
    ...orderProviders,
    ...orderItemProviders,
    ...orderShippingProviders,
    ...orderPaymentProviders,
    ...orderStatusHistoryProviders,
    ...productProviders,
    ...productVariantProviders,
    ...databaseProviders,
  ],
  exports: [OrderService],
})
export class OrderModule {}
