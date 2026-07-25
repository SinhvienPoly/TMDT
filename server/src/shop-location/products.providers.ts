import { DataSource } from 'typeorm';

import { DATA_SOURCE, SHOP_LOCATION_REPOSITORY } from 'common/const';
import { ShopLocation } from './entities/shop-location.entity';

export const shopLocationProviders = [
  {
    provide: SHOP_LOCATION_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ShopLocation),
    inject: [DATA_SOURCE],
  },
];
