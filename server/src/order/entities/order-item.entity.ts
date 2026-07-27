import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';

import { Order } from './order.entity';
import { Product } from 'products/entities/product.entity';
import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum OrderItemStatus {
  ACTIVE = 'active', // Bình thường
  CANCELLED = 'cancelled', // Dòng này bị huỷ riêng
  RETURNED = 'returned', // Đã trả hàng
}

/**
 * Từng dòng sản phẩm trong đơn hàng
 * Snapshot giá tại thời điểm đặt — không thay đổi dù SP thay đổi giá sau
 */
@Entity('order_items')
@Check('"quantity" > 0')
@Check('"unitPrice" >= 0')
@Check('"quantity" <= "originalQuantity"')
export class OrderItem {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({ type: 'bigint' })
  orderId!: number;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order!: Order;

  // ─── Sản phẩm (snapshot tại thời điểm đặt) ───────────────────────────────
  @Column({ type: 'bigint' })
  productId!: number;

  @ManyToOne(() => Product, { eager: false })
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @Column({ type: 'bigint', nullable: true, comment: 'Biến thể được chọn' })
  variantId?: number;

  @ManyToOne(() => ProductVariant, { nullable: true, eager: false })
  @JoinColumn({ name: 'variantId' })
  variant?: ProductVariant;

  // ─── Snapshot tên/SKU (lưu cố định, không đổi theo SP) ───────────────────
  @Column({
    type: 'varchar',
    length: 500,
    comment: 'Tên sản phẩm tại thời điểm đặt',
  })
  productName!: string;

  @Column({
    type: 'varchar',
    length: 150,
    nullable: true,
    comment: 'SKU biến thể',
  })
  sku?: string;

  @Column({
    type: 'varchar',
    length: 300,
    nullable: true,
    comment: 'Tên biến thể (Trắng / M)',
  })
  variantName?: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
    comment: 'Ảnh sản phẩm tại thời điểm đặt',
  })
  imageUrl!: string;

  // ─── Số lượng ────────────────────────────────────────────────────────────
  @Column({ type: 'integer', comment: 'Số lượng đặt ban đầu' })
  originalQuantity!: number;

  @Column({
    type: 'integer',
    comment: 'Số lượng hiện tại (có thể giảm nếu trả 1 phần)',
  })
  quantity!: number;

  @Column({ type: 'integer', default: 0, comment: 'Số lượng đã trả hàng' })
  returnedQuantity!: number;

  // ─── Giá (VNĐ) — snapshot tại thời điểm đặt ─────────────────────────────
  @Column({ type: 'integer', comment: 'Giá gốc niêm yết (VNĐ)' })
  originalPrice!: number;

  @Column({
    type: 'integer',
    comment: 'Đơn giá thực tính (VNĐ) — có thể đã áp KM',
  })
  unitPrice!: number;

  @Column({ type: 'integer', default: 0, comment: 'Giảm giá dòng (VNĐ)' })
  discountAmount!: number;

  @Column({
    type: 'bigint',
    comment: 'Thành tiền (VNĐ) = unitPrice × quantity - discount',
  })
  lineTotal!: number;

  // ─── Vật lý ──────────────────────────────────────────────────────────────
  @Column({
    type: 'integer',
    default: 0,
    comment: 'Trọng lượng/sản phẩm (gram)',
  })
  weightGram!: number;

  @Column({ type: 'boolean', default: false })
  isBulky!: boolean;

  @ApiPropertyOptional({
    enum: OrderItemStatus,
    enumName: 'OrderItemStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({
    type: 'enum',
    enum: OrderItemStatus,
    default: OrderItemStatus.ACTIVE,
  })
  status!: OrderItemStatus;

  @Column({ type: 'text', nullable: true })
  note?: string;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get discountPercent(): number {
    if (!this.originalPrice || this.originalPrice === 0) return 0;
    return Math.round(
      ((this.originalPrice - this.unitPrice) / this.originalPrice) * 100,
    );
  }

  get totalWeight(): number {
    return this.weightGram * this.quantity;
  }
}
