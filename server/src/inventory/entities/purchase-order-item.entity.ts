import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { PurchaseOrder } from './purchase-order.entity';
import { Product } from 'products/entities/product.entity';
import { ProductVariant } from 'product-variant/entities/product-variant.entity';

/**
 * Từng dòng sản phẩm trong phiếu nhập hàng
 */
@Entity('purchase_order_items')
@Check('"quantityOrdered" > 0')
@Check('"quantityReceived" >= 0')
@Check('"unitPrice" >= 0')
export class PurchaseOrderItem {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  // ─── Quan hệ ─────────────────────────────────────────────────────────────
  @Column({ type: 'bigint' })
  purchaseOrderId!: number;

  @ManyToOne(() => PurchaseOrder, (po) => po.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'purchaseOrderId' })
  purchaseOrder!: PurchaseOrder;

  @Column({ type: 'bigint', comment: 'ID sản phẩm' })
  productId!: number;

  @ManyToOne(() => Product, { eager: false })
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @Column({ type: 'bigint', nullable: true, comment: 'ID biến thể' })
  variantId!: number;

  @ManyToOne(() => ProductVariant, { nullable: true, eager: false })
  @JoinColumn({ name: 'variantId' })
  variant!: ProductVariant;

  // ─── Snapshot tên (lưu cố định) ──────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
    comment: 'Tên SP tại thời điểm tạo phiếu',
  })
  productName!: string;

  @Column({
    type: 'varchar',
    length: 150,
    nullable: true,
    comment: 'SKU biến thể',
  })
  sku!: string;

  @Column({
    type: 'varchar',
    length: 300,
    nullable: true,
    comment: 'Tên biến thể',
  })
  variantName!: string;

  // ─── Số lượng ────────────────────────────────────────────────────────────
  @Column({ type: 'integer', comment: 'Số lượng đặt hàng NCC' })
  quantityOrdered!: number;

  @Column({ type: 'integer', default: 0, comment: 'Số lượng đã nhận vào kho' })
  quantityReceived!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Số lượng bị từ chối / trả lại NCC',
  })
  quantityRejected!: number;

  // ─── Giá (VNĐ) ───────────────────────────────────────────────────────────
  @Column({ type: 'integer', comment: 'Đơn giá nhập từ NCC (VNĐ)' })
  unitPrice!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Chiết khấu trên dòng này (VNĐ)',
  })
  discountAmount!: number;

  @Column({
    type: 'bigint',
    comment: 'Thành tiền = unitPrice × quantityOrdered - discount (VNĐ)',
  })
  lineTotal!: number;

  // ─── Lô hàng ─────────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã lô / batch của NCC',
  })
  batchCode!: string;

  @Column({ type: 'date', nullable: true, comment: 'Hạn sử dụng' })
  expiryDate!: Date;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Vị trí đặt hàng trong kho',
  })
  warehouseLocation!: string;

  @Column({ type: 'text', nullable: true })
  note!: string;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get quantityPending(): number {
    return this.quantityOrdered - this.quantityReceived - this.quantityRejected;
  }
  get isFullyReceived(): boolean {
    return this.quantityReceived >= this.quantityOrdered;
  }
  get receivedPercent(): number {
    return Math.round((this.quantityReceived / this.quantityOrdered) * 100);
  }
}
