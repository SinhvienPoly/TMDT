import { DataSource } from 'typeorm';

import { DATA_SOURCE, INVENTORY_STOCK_REPOSITORY } from 'common/const';
import { InventoryStock } from './entities/inventory-stock.entity';

export const inventoryProviders = [
  {
    provide: INVENTORY_STOCK_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(InventoryStock),
    inject: [DATA_SOURCE],
  },
];
