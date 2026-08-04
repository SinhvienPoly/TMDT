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
import { Product } from 'products/entities/product.entity';
import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';

/**
 * Snapshot tồn kho hiện tại theo (sản phẩm × biến thể × kho)
 *
 * Được cập nhật tự động sau mỗi InventoryTransaction.
 * Dùng để query nhanh — không cần SUM toàn bộ lịch sử.
 */
@Entity('inventory_stocks')
@Check('"quantityOnHand" >= 0')
@Check('"quantityReserved" >= 0')
@Check('"quantityIncoming" >= 0')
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
    comment: 'ID biến thể (null = SP không có biến thể)',
  })
  variantId!: number;

  @ManyToOne(() => ProductVariant, { nullable: true, eager: false })
  @JoinColumn({ name: 'variantId' })
  variant!: ProductVariant;

  @Column({ type: 'bigint', nullable: true, comment: 'ID kho / cửa hàng' })
  shopLocationId!: number;

  @ManyToOne(() => ShopLocation, { nullable: true, eager: false })
  @JoinColumn({ name: 'shopLocationId' })
  shopLocation!: ShopLocation;

  // ─── Số lượng ────────────────────────────────────────────────────────────
  @Column({
    type: 'integer',
    default: 0,
    comment: 'Tồn kho thực tế trong kho (đã nhập, chưa xuất)',
  })
  quantityOnHand!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Đang giữ cho đơn hàng chờ xử lý',
  })
  quantityReserved!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Đang trên đường về (đã đặt NCC, chưa nhận)',
  })
  quantityIncoming!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Đang trên đường chuyển kho',
  })
  quantityInTransit!: number;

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
    comment: 'Tồn kho tối đa cho phép (null = không giới hạn)',
  })
  maxStockLevel!: number;

  @Column({
    type: 'integer',
    nullable: true,
    comment: 'Mức tồn kho tái đặt hàng (reorder point)',
  })
  reorderPoint!: number;

  @Column({
    type: 'integer',
    nullable: true,
    comment: 'Số lượng tái đặt hàng gợi ý',
  })
  reorderQuantity!: number;

  // ─── Lô hàng ─────────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã lô hàng hiện tại (batch/lot)',
  })
  batchCode!: string;

  @Column({ type: 'date', nullable: true, comment: 'Hạn sử dụng lô hiện tại' })
  expiryDate!: Date;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Vị trí trong kho (kệ, ngăn)',
  })
  warehouseLocation!: string;

  // ─── Giá vốn (VNĐ) ───────────────────────────────────────────────────────
  @Column({
    type: 'integer',
    default: 0,
    comment: 'Giá vốn bình quân gia quyền (VNĐ)',
  })
  averageCostPrice!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Giá vốn nhập gần nhất (VNĐ)',
  })
  lastCostPrice!: number;

  @Column({
    type: 'bigint',
    default: 0,
    comment: 'Tổng giá trị tồn kho = quantityOnHand × averageCostPrice (VNĐ)',
  })
  totalInventoryValue!: number;

  // ─── Trạng thái cảnh báo ─────────────────────────────────────────────────
  @Column({
    type: 'boolean',
    default: false,
    comment: 'Cờ cảnh báo tồn kho thấp',
  })
  isLowStock!: boolean;

  @Column({ type: 'boolean', default: false, comment: 'Hết hàng hoàn toàn' })
  isOutOfStock!: boolean;

  @Column({ type: 'boolean', default: false, comment: 'Cần tái đặt hàng' })
  needsReorder!: boolean;

  @Column({ type: 'boolean', default: true, comment: 'Đang theo dõi tồn kho' })
  isTracked!: boolean;

  // ─── Thống kê hoạt động ──────────────────────────────────────────────────
  @Column({ type: 'integer', default: 0, comment: 'Tổng số lần nhập kho' })
  totalReceived!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Tổng số lần xuất kho (bán)',
  })
  totalSold!: number;

  @Column({ type: 'integer', default: 0, comment: 'Tổng số lần điều chỉnh' })
  totalAdjusted!: number;

  // ─── Audit ───────────────────────────────────────────────────────────────
  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID giao dịch cuối cùng cập nhật bản ghi này',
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
    comment: 'Lần bán / xuất gần nhất',
  })
  lastSoldAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Lần kiểm kê gần nhất',
  })
  lastStocktakeAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // ─── Computed ─────────────────────────────────────────────────────────────
  /** Tồn kho có thể bán = onHand - reserved */
  get quantityAvailable(): number {
    return Math.max(0, this.quantityOnHand - this.quantityReserved);
  }

  /** Tổng dự kiến = onHand + incoming - reserved */
  get quantityProjected(): number {
    return this.quantityOnHand + this.quantityIncoming - this.quantityReserved;
  }

  /** Hàng đang di chuyển (incoming + in-transit) */
  get quantityMoving(): number {
    return this.quantityIncoming + this.quantityInTransit;
  }
}
