import { DataSource } from 'typeorm';

import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { ProductImage } from 'product-image/entities/product-image.entity';
import { Category } from 'category/entities/category.entity';
import { Product } from 'products/entities/product.entity';
import { User } from 'users/entities/user.entity';
import { InventoryStock } from 'inventory/entities/inventory-stock.entity';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';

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
        ],
        synchronize: true, // Lưu ý: Chỉ dùng true khi development, không dùng cho production
      });

      return dataSource.initialize();
    },
  },
];
