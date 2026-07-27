import { DataSource } from 'typeorm';

import {
  DATA_SOURCE,
  ORDER_ITEM_REPOSITORY,
  ORDER_PAYMENT_REPOSITORY,
  ORDER_REPOSITORY,
  ORDER_RETURN_ITEMS_REPOSITORY,
  ORDER_RETURN_REPOSITORY,
  ORDER_SHIPPING_REPOSITORY,
  ORDER_STATUS_HISTORY_REPOSITORY,
} from 'common/const';
import { Order } from './entities/order.entity';

export const orderProviders = [
  {
    provide: ORDER_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Order),
    inject: [DATA_SOURCE],
  },
];

export const orderItemProviders = [
  {
    provide: ORDER_ITEM_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Order),
    inject: [DATA_SOURCE],
  },
];

export const orderPaymentProviders = [
  {
    provide: ORDER_PAYMENT_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Order),
    inject: [DATA_SOURCE],
  },
];

export const orderReturnProviders = [
  {
    provide: ORDER_RETURN_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Order),
    inject: [DATA_SOURCE],
  },
];

export const orderReturnItemsProviders = [
  {
    provide: ORDER_RETURN_ITEMS_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Order),
    inject: [DATA_SOURCE],
  },
];

export const orderShippingProviders = [
  {
    provide: ORDER_SHIPPING_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Order),
    inject: [DATA_SOURCE],
  },
];

export const orderStatusHistoryProviders = [
  {
    provide: ORDER_STATUS_HISTORY_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Order),
    inject: [DATA_SOURCE],
  },
];
