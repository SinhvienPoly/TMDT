import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';

import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';
import { Product } from 'products/entities/product.entity';

/**
 * Entity tồn kho hiện tại
 *
 * Lưu snapshot tồn kho theo từng (sản phẩm/biến thể × kho).
 * Được cập nhật sau mỗi InventoryTransaction.
 * Dùng để query nhanh mà không cần SUM toàn bộ transaction.
 */
@Entity('inventory_stocks')
@Check('"quantityOnHand" >= 0')
@Check('"quantityReserved" >= 0')
export class InventoryStock {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  // ─── Định danh ───────────────────────────────────────────────────────────
  @Column({ type: 'bigint', comment: 'ID sản phẩm' })
  productId!: number;

  @ManyToOne(() => Product, { nullable: false, eager: false })
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID biến thể (null nếu SP không có biến thể)',
  })
  variantId?: number;

  @ManyToOne(() => ProductVariant, { nullable: true, eager: false })
  @JoinColumn({ name: 'variantId' })
  variant?: ProductVariant;

  @Column({ type: 'bigint', comment: 'ID kho / cửa hàng', nullable: true })
  shopLocationId?: number;

  @ManyToOne(() => ShopLocation, { nullable: true, eager: false })
  @JoinColumn({ name: 'shopLocationId' })
  shopLocation?: ShopLocation;

  // ─── Số lượng ────────────────────────────────────────────────────────────
  /** Tồn kho vật lý (đã nhập, chưa xuất) */
  @Column({ type: 'integer', default: 0, comment: 'Tồn kho thực tế trong kho' })
  quantityOnHand!: number;

  /** Số lượng đang giữ cho đơn hàng chờ xử lý */
  @Column({ type: 'integer', default: 0, comment: 'Đang giữ cho đơn hàng' })
  quantityReserved!: number;

  /** Số lượng đang trên đường về (đã đặt NCC nhưng chưa nhận) */
  @Column({ type: 'integer', default: 0, comment: 'Đang về từ nhà cung cấp' })
  quantityIncoming!: number;

  // ─── Ngưỡng cảnh báo ─────────────────────────────────────────────────────
  @Column({
    type: 'integer',
    default: 5,
    comment: 'Ngưỡng cảnh báo tồn kho thấp',
  })
  lowStockThreshold!: number;

  @Column({
    type: 'integer',
    nullable: true,
    comment: 'Tồn kho tối đa cho phép',
  })
  maxStockLevel!: number;

  // ─── Giá (VNĐ) ───────────────────────────────────────────────────────────
  /** Giá nhập bình quân gia quyền (cập nhật sau mỗi lần nhập) */
  @Column({ type: 'integer', default: 0, comment: 'Giá vốn bình quân (VNĐ)' })
  averageCostPrice!: number;

  /** Tổng giá trị tồn kho = quantityOnHand × averageCostPrice */
  @Column({ type: 'bigint', default: 0, comment: 'Tổng giá trị tồn kho (VNĐ)' })
  totalInventoryValue!: number;

  // ─── Trạng thái ──────────────────────────────────────────────────────────
  @Column({
    type: 'boolean',
    default: false,
    comment: 'Cờ cảnh báo tồn kho thấp',
  })
  isLowStock!: boolean;

  @Column({ type: 'boolean', default: false, comment: 'Hết hàng hoàn toàn' })
  isOutOfStock!: boolean;

  // ─── Audit ───────────────────────────────────────────────────────────────
  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID giao dịch cuối cùng cập nhật',
  })
  lastTransactionId!: number;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Lần nhập hàng gần nhất',
  })
  lastReceivedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Lần bán hàng gần nhất',
  })
  lastSoldAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // ─── Computed ─────────────────────────────────────────────────────────────
  /** Tồn kho có thể bán = tổng - đang giữ */
  get quantityAvailable(): number {
    return Math.max(0, this.quantityOnHand - this.quantityReserved);
  }

  /** Tổng kể cả hàng đang về */
  get quantityTotal(): number {
    return this.quantityOnHand + this.quantityIncoming;
  }
}
