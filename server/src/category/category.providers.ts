import { DataSource } from 'typeorm';

import { DATA_SOURCE, CATEGORY_REPOSITORY } from 'common/const';
import { Category } from './entities/category.entity';

export const categoryProviders = [
  {
    provide: CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Category),
    inject: [DATA_SOURCE],
  },
];
