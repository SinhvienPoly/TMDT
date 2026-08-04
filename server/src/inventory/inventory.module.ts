import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { databaseProviders } from 'common/lib/database.providers';
import { InventoryController } from './inventory.controller';
import { DatabaseModule } from 'common/lib/database.module';
import {
  inventoryProviders,
  inventoryTransactionProviders,
  purchaseOrderItemsProviders,
  purchaseOrderProviders,
  stockTakeItemsProviders,
  stockTakeProviders,
  stockTransferItemsProviders,
  stockTransferProviders,
} from './inventory.providers';
import { InventoryService } from './inventory.service';
import { WebhookService } from './webhook.service';
import { ProductsModule } from 'products/products.module';
import { ProductVariantModule } from 'product-variant/product-variant.module';

@Module({
  imports: [DatabaseModule, HttpModule, ProductsModule, ProductVariantModule],
  controllers: [InventoryController],
  providers: [
    InventoryService,
    WebhookService,
    ...inventoryProviders,
    ...inventoryTransactionProviders,
    ...purchaseOrderProviders,
    ...purchaseOrderItemsProviders,
    ...stockTransferProviders,
    ...stockTransferItemsProviders,
    ...stockTakeProviders,
    ...stockTakeItemsProviders,
    ...databaseProviders,
  ],
  exports: [InventoryService],
})
export class InventoryModule {}
