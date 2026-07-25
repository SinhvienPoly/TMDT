import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Check,
} from 'typeorm';
import { Product } from 'products/entities/product.entity';
import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';

/**
 * Loại giao dịch kho
 */
export enum TransactionType {
  // ─── Nhập hàng ───────────────────────────────────────────────────────────
  PURCHASE_IN = 'purchase_in', // Nhập từ nhà cung cấp
  RETURN_IN = 'return_in', // Khách trả hàng về
  TRANSFER_IN = 'transfer_in', // Nhận hàng chuyển kho
  ADJUSTMENT_IN = 'adjustment_in', // Điều chỉnh tăng (kiểm kê)
  PRODUCTION_IN = 'production_in', // Sản xuất xong nhập kho

  // ─── Xuất hàng ───────────────────────────────────────────────────────────
  SALE_OUT = 'sale_out', // Xuất bán đơn hàng
  RETURN_OUT = 'return_out', // Trả hàng về nhà cung cấp
  TRANSFER_OUT = 'transfer_out', // Chuyển sang kho khác
  ADJUSTMENT_OUT = 'adjustment_out', // Điều chỉnh giảm (kiểm kê)
  DAMAGE_OUT = 'damage_out', // Hàng hỏng / thanh lý
  SAMPLE_OUT = 'sample_out', // Xuất hàng mẫu

  // ─── Đặc biệt ────────────────────────────────────────────────────────────
  RESERVE = 'reserve', // Giữ hàng cho đơn
  UNRESERVE = 'unreserve', // Giải phóng hàng giữ
  STOCKTAKE = 'stocktake', // Kiểm kê (snapshot)
}

export enum TransactionStatus {
  PENDING = 'pending', // Chờ xử lý
  CONFIRMED = 'confirmed', // Đã xác nhận
  CANCELLED = 'cancelled', // Đã huỷ
}

/**
 * Entity giao dịch kho - ghi nhận MỌI biến động tồn kho
 *
 * Nguyên tắc:
 * - quantity > 0: nhập kho (tồn kho tăng)
 * - quantity < 0: xuất kho (tồn kho giảm)
 * - Không bao giờ sửa / xoá bản ghi → chỉ tạo bản ghi đảo ngược
 * - Tồn kho hiện tại = SUM(quantity) theo productId + shopLocationId
 */
@Entity('inventory_transactions')
@Index('idx_inv_product_shop', ['productId', 'shopLocationId'])
@Index('idx_inv_variant_shop', ['variantId', 'shopLocationId'])
@Index('idx_inv_type_status', ['type', 'status'])
@Index('idx_inv_ref', ['referenceType', 'referenceId'])
@Index('idx_inv_created', ['createdAt'])
@Check('"quantity" != 0')
export class InventoryTransaction {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  // ─── Sản phẩm ────────────────────────────────────────────────────────────
  @Column({ type: 'bigint', comment: 'ID sản phẩm' })
  productId!: number;

  @ManyToOne(() => Product, { nullable: false, eager: false })
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID biến thể (null = sản phẩm không có biến thể)',
  })
  variantId!: number;

  @ManyToOne(() => ProductVariant, { nullable: true, eager: false })
  @JoinColumn({ name: 'variantId' })
  variant!: ProductVariant;

  // ─── Kho ─────────────────────────────────────────────────────────────────
  @Column({ type: 'bigint', comment: 'ID kho / cửa hàng' })
  shopLocationId!: number;

  @ManyToOne(() => ShopLocation, { nullable: false, eager: false })
  @JoinColumn({ name: 'shopLocationId' })
  shopLocation!: ShopLocation;

  // ─── Giao dịch ───────────────────────────────────────────────────────────
  @Column({ type: 'enum', enum: TransactionType, comment: 'Loại giao dịch' })
  type!: TransactionType;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.CONFIRMED,
  })
  status!: TransactionStatus;

  /**
   * Số lượng thay đổi:
   *   > 0 = nhập (PURCHASE_IN, RETURN_IN, TRANSFER_IN, ...)
   *   < 0 = xuất (SALE_OUT, DAMAGE_OUT, TRANSFER_OUT, ...)
   */
  @Column({ type: 'integer', comment: 'Số lượng thay đổi (+ nhập / - xuất)' })
  quantity!: number;

  /** Tồn kho trước giao dịch (snapshot để audit) */
  @Column({ type: 'integer', comment: 'Tồn kho trước giao dịch' })
  stockBefore!: number;

  /** Tồn kho sau giao dịch (snapshot để audit) */
  @Column({ type: 'integer', comment: 'Tồn kho sau giao dịch' })
  stockAfter!: number;

  // ─── Giá (VNĐ) ───────────────────────────────────────────────────────────
  @Column({
    type: 'integer',
    nullable: true,
    comment: 'Đơn giá tại thời điểm giao dịch (VNĐ)',
  })
  unitPrice!: number;

  @Column({
    type: 'integer',
    nullable: true,
    comment: 'Tổng giá trị giao dịch (VNĐ)',
  })
  totalValue!: number;

  // ─── Tham chiếu nguồn ────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Loại tài liệu nguồn (order, purchase_order, ...)',
  })
  referenceType!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'ID tài liệu nguồn',
  })
  referenceId!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Số phiếu / mã giao dịch gốc',
  })
  referenceCode!: string;

  // ─── Nhà cung cấp / Đối tác ──────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Tên nhà cung cấp / đối tác',
  })
  partnerName!: string;

  // ─── Kho đích (chuyển kho) ───────────────────────────────────────────────
  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'Kho đích khi chuyển kho',
  })
  destinationShopId!: number;

  // ─── Ghi chú ─────────────────────────────────────────────────────────────
  @Column({ type: 'text', nullable: true, comment: 'Ghi chú / lý do' })
  note!: string;

  /** ID người thực hiện */
  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên thực hiện' })
  createdBy!: number;

  /** ID giao dịch bị đảo ngược (khi cancel) */
  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID giao dịch gốc bị hoàn tác',
  })
  reversedTransactionId!: number;

  @CreateDateColumn({ comment: 'Thời gian giao dịch' })
  createdAt!: Date;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get isInbound(): boolean {
    return this.quantity > 0;
  }

  get isOutbound(): boolean {
    return this.quantity < 0;
  }

  get absoluteQuantity(): number {
    return Math.abs(this.quantity);
  }
}
