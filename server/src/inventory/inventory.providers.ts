import { DataSource } from 'typeorm';

import {
  DATA_SOURCE,
  INVENTORY_STOCK_REPOSITORY,
  INVENTORY_TRANSACTION_REPOSITORY,
  PURCHASE_ORDER_REPOSITORY,
  PURCHASE_ORDER_ITEMS_REPOSITORY,
  STOCK_TRANSFER_REPOSITORY,
  STOCK_TRANSFER_ITEMS_REPOSITORY,
  STOCK_TAKE_REPOSITORY,
  STOCK_TAKE_ITEMS_REPOSITORY,
} from 'common/const';
import { InventoryStock } from './entities/inventory-stock.entity';

export const inventoryProviders = [
  {
    provide: INVENTORY_STOCK_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];

export const inventoryTransactionProviders = [
  {
    provide: INVENTORY_TRANSACTION_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];

export const purchaseOrderProviders = [
  {
    provide: PURCHASE_ORDER_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];

export const purchaseOrderItemsProviders = [
  {
    provide: PURCHASE_ORDER_ITEMS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];

export const stockTransferProviders = [
  {
    provide: STOCK_TRANSFER_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];

export const stockTransferItemsProviders = [
  {
    provide: STOCK_TRANSFER_ITEMS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];

export const stockTakeProviders = [
  {
    provide: STOCK_TAKE_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];

export const stockTakeItemsProviders = [
  {
    provide: STOCK_TAKE_ITEMS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];
