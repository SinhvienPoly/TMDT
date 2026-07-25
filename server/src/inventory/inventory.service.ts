import { DataSource, EntityManager, Repository } from 'typeorm';
import { Inject, Injectable } from '@nestjs/common';

import { DATA_SOURCE, INVENTORY_STOCK_REPOSITORY } from 'common/const';
import { InventoryStock } from './entities/inventory-stock.entity';
import {
  InventoryTransaction,
  TransactionType,
} from './dto/inventory-transaction.entity';

/** Các loại giao dịch XUẤT hàng (quantity sẽ được lưu âm) */
const OUTBOUND_TYPES = new Set([
  TransactionType.SALE_OUT,
  TransactionType.RETURN_OUT,
  TransactionType.TRANSFER_OUT,
  TransactionType.ADJUSTMENT_OUT,
  TransactionType.DAMAGE_OUT,
  TransactionType.SAMPLE_OUT,
  TransactionType.RESERVE,
]);

@Injectable()
export class InventoryService {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,

    @Inject(INVENTORY_STOCK_REPOSITORY)
    private stockRepo: Repository<InventoryStock>,
  ) {}

  // ════════════════════════════════════════════════════════════════════════════
  // PRIVATE HELPERS
  // ════════════════════════════════════════════════════════════════════════════

  private async getOrCreateStock(
    manager: EntityManager,
    productId: number,
    variantId: number,
    shopLocationId: number,
  ): Promise<InventoryStock> {
    const stock = await manager.findOne(InventoryStock, {
      where: { productId, variantId: variantId ?? null, shopLocationId },
    });
    if (!stock) {
      manager.create(InventoryStock, {
        productId,
        variantId: variantId,
        shopLocationId,
        quantityOnHand: 0,
        quantityReserved: 0,
        quantityIncoming: 0,
        averageCostPrice: 0,
        totalInventoryValue: 0,
      });
      await manager.save(InventoryStock);
    }
    return stock!;
  }

  private async updateStockAfterTransaction(
    manager: EntityManager,
    stock: InventoryStock,
    tx: InventoryTransaction,
  ): Promise<void> {
    const newQty = stock.quantityOnHand + tx.quantity;

    // Cập nhật giá vốn bình quân khi nhập hàng
    let newAvgCost = stock.averageCostPrice;
    if (tx.quantity > 0 && tx.unitPrice) {
      const totalOldValue = stock.quantityOnHand * stock.averageCostPrice;
      const totalNewValue = tx.quantity * tx.unitPrice;
      const totalQty = stock.quantityOnHand + tx.quantity;
      newAvgCost =
        totalQty > 0
          ? Math.round((totalOldValue + totalNewValue) / totalQty)
          : 0;
    }

    // Cập nhật reserved khi RESERVE / UNRESERVE
    let newReserved = stock.quantityReserved;
    if (tx.type === TransactionType.RESERVE) {
      newReserved += Math.abs(tx.quantity);
    } else if (tx.type === TransactionType.UNRESERVE) {
      newReserved = Math.max(0, newReserved - Math.abs(tx.quantity));
    } else if (tx.type === TransactionType.SALE_OUT) {
      // Khi xuất bán → giải phóng reserved tương ứng
      newReserved = Math.max(0, newReserved - Math.abs(tx.quantity));
    }

    const isLowStock = newQty > 0 && newQty <= stock.lowStockThreshold;
    const isOutOfStock = newQty <= 0;

    await manager.update(InventoryStock, stock.id, {
      quantityOnHand: Math.max(0, newQty),
      quantityReserved: newReserved,
      averageCostPrice: newAvgCost,
      totalInventoryValue: Math.max(0, newQty) * newAvgCost,
      isLowStock,
      isOutOfStock,
      lastTransactionId: tx.id,
      lastReceivedAt: tx.quantity > 0 ? new Date() : stock.lastReceivedAt,
      lastSoldAt:
        tx.type === TransactionType.SALE_OUT ? new Date() : stock.lastSoldAt,
    });
  }

  formatVND(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  }
}
