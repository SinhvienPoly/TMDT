import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { Stocktake } from './stocktake.entity';
import { Product } from 'products/entities/product.entity';
import { ProductVariant } from 'product-variant/entities/product-variant.entity';

export enum CountStatus {
  PENDING = 'pending', // Chưa đếm
  COUNTED = 'counted', // Đã đếm lần 1
  RECOUNTED = 'recounted', // Đã đếm lại lần 2
  CONFIRMED = 'confirmed', // Đã xác nhận kết quả
}

/**
 * Từng dòng sản phẩm trong phiếu kiểm kê
 * Hỗ trợ đếm 2 lần (count / recount) để đảm bảo chính xác
 */
@Entity('stocktake_items')
@Check('"quantitySystem"  >= 0')
@Check('"quantityActual"  >= 0')
@Check('"quantityRecount" IS NULL OR "quantityRecount" >= 0')
export class StocktakeItem {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({ type: 'bigint' })
  stocktakeId!: number;

  @ManyToOne(() => Stocktake, (s) => s.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stocktakeId' })
  stocktake!: Stocktake;

  // ─── Sản phẩm ────────────────────────────────────────────────────────────
  @Column({ type: 'bigint' })
  productId!: number;

  @ManyToOne(() => Product, { eager: false })
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @Column({ type: 'bigint', nullable: true })
  variantId!: number;

  @ManyToOne(() => ProductVariant, { nullable: true, eager: false })
  @JoinColumn({ name: 'variantId' })
  variant!: ProductVariant;

  // ─── Snapshot tên ────────────────────────────────────────────────────────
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

  // ─── Vị trí trong kho ────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Kệ / ngăn / vị trí trong kho',
  })
  warehouseLocation!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã lô hàng',
  })
  batchCode!: string;

  @Column({ type: 'date', nullable: true, comment: 'Hạn sử dụng' })
  expiryDate!: Date;

  // ─── Số lượng đối chiếu ──────────────────────────────────────────────────
  @Column({
    type: 'integer',
    comment: 'Số lượng theo hệ thống tại thời điểm tạo phiếu',
  })
  quantitySystem!: number;

  @Column({ type: 'integer', default: 0, comment: 'Số lượng đếm lần 1' })
  quantityActual!: number;

  @Column({
    type: 'integer',
    nullable: true,
    comment: 'Số lượng đếm lại lần 2 (khi chênh lệch lớn)',
  })
  quantityRecount!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Số lượng cuối cùng được xác nhận',
  })
  quantityConfirmed!: number;

  // ─── Chênh lệch ──────────────────────────────────────────────────────────
  @Column({
    type: 'integer',
    comment: 'Chênh lệch cuối = confirmed - system (+thừa / -thiếu)',
  })
  discrepancy!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Giá vốn tại thời điểm kiểm kê (VNĐ)',
  })
  unitCostPrice!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Giá trị chênh lệch = discrepancy × unitCostPrice (VNĐ)',
  })
  discrepancyValue!: number;

  // ─── Trạng thái đếm ──────────────────────────────────────────────────────
  @Column({ type: 'enum', enum: CountStatus, default: CountStatus.PENDING })
  countStatus!: CountStatus;

  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên đếm lần 1' })
  countedBy!: number;

  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên đếm lại' })
  recountedBy!: number;

  // ─── Ghi chú ─────────────────────────────────────────────────────────────
  @Column({
    type: 'text',
    nullable: true,
    comment: 'Lý do chênh lệch / ghi chú',
  })
  note!: string;

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Ghi chú của người xét duyệt',
  })
  reviewNote!: string;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get hasDiscrepancy(): boolean {
    return this.discrepancy !== 0;
  }

  get needsRecount(): boolean {
    return (
      Math.abs(this.discrepancy) > 0 && this.countStatus === CountStatus.COUNTED
    );
  }

  get discrepancyType(): 'surplus' | 'shortage' | 'match' {
    if (this.discrepancy > 0) return 'surplus';
    if (this.discrepancy < 0) return 'shortage';
    return 'match';
  }

  get discrepancyPercent(): number {
    if (!this.quantitySystem) return 0;
    return Math.abs(Math.round((this.discrepancy / this.quantitySystem) * 100));
  }
}
