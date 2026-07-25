import { DataSource } from 'typeorm';

import { DATA_SOURCE, PRODUCT_IMAGE_REPOSITORY } from 'common/const';
import { ProductImage } from './entities/product-image.entity';

export const productImageProviders = [
  {
    provide: PRODUCT_IMAGE_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ProductImage),
    inject: [DATA_SOURCE],
  },
];
