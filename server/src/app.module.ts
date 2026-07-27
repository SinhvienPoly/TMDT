import { CacheInterceptor, CacheModule } from '@nestjs/cache-manager';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { Module } from '@nestjs/common';

import { ProductVariantModule } from './product-variant/product-variant.module';
import { ShopLocationModule } from './shop-location/shop-location.module';
import { ProductImageModule } from 'product-image/product-image.module';
import { InventoryModule } from './inventory/inventory.module';
import { ProductsModule } from './products/products.module';
import { CategoryModule } from './category/category.module';
import { CaslModule } from 'common/casl/casl.module';
import { UsersModule } from './users/users.module';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { AppService } from './app.service';
import { OrderModule } from './order/order.module';
@Module({
  imports: [
    // Database
    ConfigModule.forRoot({ isGlobal: true }),
    // Caching
    CacheModule.register(),

    // Modules
    UsersModule,

    AuthModule,

    ProductsModule,

    CaslModule,

    InventoryModule,

    ProductVariantModule,

    CategoryModule,

    ProductImageModule,

    ShopLocationModule,

    OrderModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
    AppService,
  ],
})
export class AppModule {}
