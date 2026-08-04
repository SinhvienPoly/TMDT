import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { StockTransfer } from './stock-transfer.entity';
import { Product } from 'products/entities/product.entity';
import { ProductVariant } from 'product-variant/entities/product-variant.entity';

/**
 * Từng dòng sản phẩm trong phiếu chuyển kho
 */
@Entity('stock_transfer_items')
@Check('"quantityRequested" > 0')
@Check('"quantityShipped"  >= 0')
@Check('"quantityReceived" >= 0')
export class StockTransferItem {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({ type: 'bigint' })
  stockTransferId!: number;

  @ManyToOne(() => StockTransfer, (t) => t.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stockTransferId' })
  stockTransfer!: StockTransfer;

  // ─── Sản phẩm ────────────────────────────────────────────────────────────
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
    comment: 'Tên sản phẩm',
  })
  productName!: string;

  @Column({ type: 'varchar', length: 150, nullable: true, comment: 'SKU' })
  sku!: string;

  @Column({
    type: 'varchar',
    length: 300,
    nullable: true,
    comment: 'Tên biến thể',
  })
  variantName!: string;

  // ─── Số lượng ────────────────────────────────────────────────────────────
  @Column({ type: 'integer', comment: 'Số lượng yêu cầu chuyển' })
  quantityRequested!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Số lượng kho nguồn đã xuất',
  })
  quantityShipped!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Số lượng kho đích đã nhận thực tế',
  })
  quantityReceived!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Số lượng bị từ chối tại kho đích',
  })
  quantityRejected!: number;

  // ─── Lô hàng ─────────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã lô hàng',
  })
  batchCode!: string;

  @Column({ type: 'date', nullable: true, comment: 'Hạn sử dụng' })
  expiryDate!: Date;

  // ─── Vị trí ──────────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Vị trí trong kho nguồn',
  })
  fromLocation!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Vị trí trong kho đích',
  })
  toLocation!: string;

  // ─── Giá vốn ─────────────────────────────────────────────────────────────
  @Column({
    type: 'integer',
    default: 0,
    comment: 'Giá vốn tại thời điểm chuyển (VNĐ)',
  })
  unitCostPrice!: number;

  @Column({ type: 'bigint', default: 0, comment: 'Tổng giá trị chuyển (VNĐ)' })
  totalCostValue!: number;

  @Column({ type: 'text', nullable: true, comment: 'Ghi chú dòng' })
  note!: string;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get quantityInTransit(): number {
    return Math.max(
      0,
      this.quantityShipped - this.quantityReceived - this.quantityRejected,
    );
  }

  get isFullyReceived(): boolean {
    return (
      this.quantityReceived + this.quantityRejected >= this.quantityShipped
    );
  }

  get discrepancy(): number {
    return this.quantityReceived - this.quantityShipped;
  }
}
