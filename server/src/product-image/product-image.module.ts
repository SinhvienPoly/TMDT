import { Module } from '@nestjs/common';
import { ProductImageService } from './product-image.service';
import { ProductImageController } from './product-image.controller';
import { productImageProviders } from './product-image.providers';
import { DatabaseModule } from 'common/lib/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [ProductImageController],
  providers: [ProductImageService, ...productImageProviders],
  exports: [ProductImageService],
})
export class ProductImageModule {}
