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
import { InventoryTransaction } from 'inventory/dto/inventory-transaction.entity';
import { PurchaseOrder } from 'inventory/entities/purchase-order.entity';
import { PurchaseOrderItem } from 'inventory/entities/purchase-order-item.entity';
import { StockTransfer } from 'inventory/entities/stock-transfer.entity';
import { StockTransferItem } from 'inventory/entities/stock-transfer-item.entity';
import { Stocktake } from 'inventory/entities/stocktake.entity';
import { StocktakeItem } from 'inventory/entities/stocktake-item.entity';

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
          ShopLocation,
          // Iventory
          InventoryStock,
          InventoryTransaction,
          PurchaseOrder,
          PurchaseOrderItem,
          StockTransfer,
          StockTransferItem,
          Stocktake,
          StocktakeItem,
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
