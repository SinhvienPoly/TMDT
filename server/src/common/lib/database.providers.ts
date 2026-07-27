import { DataSource } from 'typeorm';

import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { ProductImage } from 'product-image/entities/product-image.entity';
import { Category } from 'category/entities/category.entity';
import { Product } from 'products/entities/product.entity';
import { User } from 'users/entities/user.entity';
import { InventoryStock } from 'inventory/entities/inventory-stock.entity';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';
import { Order } from 'order/entities/order.entity';
import { OrderItem } from 'order/entities/order-item.entity';
import { OrderShipping } from 'order/entities/order-shipping.entity';
import { OrderPayment } from 'order/entities/order-payment.entity';
import { OrderReturn } from 'order/entities/order-return.entity';
import { OrderReturnItem } from 'order/entities/order-return-item.entity';
import { OrderStatusHistory } from 'order/entities/order-status-history.entity';

export const databaseProviders = [
  {
    provide: 'DATA_SOURCE',
    useFactory: async () => {
      const dataSource = new DataSource({
        type: 'postgres',
        url: process.env.DATABASE_URL,
        ssl: {
          rejectUnauthorized: false, // Cho phép kết nối tự xác thực (thường dùng cho dev/stage)
        },
        entities: [
          User,
          Product,
          ProductVariant,
          Category,
          ProductImage,
          InventoryStock,
          ShopLocation,

          // Orders
          Order,
          OrderItem,
          OrderShipping,
          OrderPayment,
          OrderReturn,
          OrderReturnItem,
          OrderShipping,
          OrderStatusHistory,
        ],
        synchronize: true, // Lưu ý: Chỉ dùng true khi development, không dùng cho production
      });

      return dataSource.initialize();
    },
  },
];
