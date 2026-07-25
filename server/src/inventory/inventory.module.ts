import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { databaseProviders } from 'common/lib/database.providers';
import { InventoryController } from './inventory.controller';
import { DatabaseModule } from 'common/lib/database.module';
import { inventoryProviders } from './inventory.providers';
import { InventoryService } from './inventory.service';
import { WebhookService } from './webhook.service';

@Module({
  imports: [DatabaseModule, HttpModule],
  controllers: [InventoryController],
  providers: [
    InventoryService,
    WebhookService,
    ...inventoryProviders,
    ...databaseProviders,
  ],
  exports: [InventoryService],
})
export class InventoryModule {}
