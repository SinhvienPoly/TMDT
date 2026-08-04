import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { Product } from 'products/entities/product.entity';
import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';

export enum TransactionType {
  PURCHASE_IN = 'purchase_in', // Nhập từ nhà cung cấp
  RETURN_IN = 'return_in', // Khách trả hàng về
  TRANSFER_IN = 'transfer_in', // Nhận hàng chuyển kho
  ADJUSTMENT_IN = 'adjustment_in', // Điều chỉnh tăng (kiểm kê)
  PRODUCTION_IN = 'production_in', // Sản xuất xong nhập kho
  SALE_OUT = 'sale_out', // Xuất bán đơn hàng
  RETURN_OUT = 'return_out', // Trả hàng về nhà cung cấp
  TRANSFER_OUT = 'transfer_out', // Chuyển sang kho khác
  ADJUSTMENT_OUT = 'adjustment_out', // Điều chỉnh giảm (kiểm kê)
  DAMAGE_OUT = 'damage_out', // Hàng hỏng / thanh lý
  SAMPLE_OUT = 'sample_out', // Xuất hàng mẫu
  RESERVE = 'reserve', // Giữ hàng cho đơn
  UNRESERVE = 'unreserve', // Giải phóng hàng giữ
  STOCKTAKE = 'stocktake', // Kiểm kê điều chỉnh
}

export enum TransactionStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

/**
 * Ghi nhận MỌI biến động tồn kho
 *
 * Nguyên tắc bất biến:
 *   - quantity > 0 = nhập kho
 *   - quantity < 0 = xuất kho
 *   - KHÔNG BAO GIỜ xoá / sửa — chỉ tạo bản ghi đảo ngược (reversal)
 *   - Tồn kho hiện tại = SUM(quantity) GROUP BY productId, shopLocationId
 */
@Entity('inventory_transactions')
@Check('"quantity" != 0')
export class InventoryTransaction {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  // ─── Sản phẩm ────────────────────────────────────────────────────────────
  @Column({ type: 'bigint', comment: 'ID sản phẩm' })
  productId!: number;

  @ManyToOne(() => Product, { eager: false })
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

  // ─── Kho ─────────────────────────────────────────────────────────────────
  @Column({ type: 'bigint', comment: 'ID kho thực hiện giao dịch' })
  shopLocationId!: number;

  @ManyToOne(() => ShopLocation, { eager: false })
  @JoinColumn({ name: 'shopLocationId' })
  shopLocation!: ShopLocation;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'Kho đích (khi chuyển kho)',
  })
  destinationShopId!: number;

  // ─── Loại & trạng thái ───────────────────────────────────────────────────
  @Column({ type: 'enum', enum: TransactionType, comment: 'Loại giao dịch' })
  type!: TransactionType;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.CONFIRMED,
    comment: 'Trạng thái giao dịch',
  })
  status!: TransactionStatus;

  // ─── Số lượng ────────────────────────────────────────────────────────────
  @Column({ type: 'integer', comment: 'Số lượng thay đổi (+nhập / -xuất)' })
  quantity!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Tồn kho TRƯỚC giao dịch (snapshot)',
  })
  stockBefore!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Tồn kho SAU giao dịch (snapshot)',
  })
  stockAfter!: number;

  // ─── Giá trị (VNĐ) ───────────────────────────────────────────────────────
  @Column({
    type: 'integer',
    nullable: true,
    comment: 'Đơn giá tại thời điểm giao dịch (VNĐ)',
  })
  unitPrice!: number;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'Tổng giá trị giao dịch (VNĐ)',
  })
  totalValue!: number;

  // ─── Lô hàng ─────────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã lô hàng (batch/lot)',
  })
  batchCode!: string;

  @Column({ type: 'date', nullable: true, comment: 'Hạn sử dụng của lô hàng' })
  expiryDate!: Date;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Vị trí trong kho (shelf/bin)',
  })
  warehouseLocation!: string;

  // ─── Tham chiếu nguồn ────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment:
      'Loại chứng từ gốc (order, purchase_order, stock_transfer, stocktake, ...)',
  })
  referenceType!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'ID chứng từ gốc',
  })
  referenceId!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Mã chứng từ gốc (ORD-xxx, PO-xxx, ...)',
  })
  referenceCode!: string;

  // ─── Đối tác ─────────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Tên nhà cung cấp / đối tác',
  })
  partnerName!: string;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
    comment: 'SĐT đối tác',
  })
  partnerPhone!: string;

  // ─── Hoàn tác ────────────────────────────────────────────────────────────
  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID giao dịch bị đảo ngược (khi cancel)',
  })
  reversedTransactionId!: number;

  @Column({
    type: 'boolean',
    default: false,
    comment: 'Đây là giao dịch đảo ngược',
  })
  isReversal!: boolean;

  // ─── Metadata ────────────────────────────────────────────────────────────
  @Column({ type: 'text', nullable: true, comment: 'Ghi chú / lý do' })
  note!: string;

  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên thực hiện' })
  createdBy!: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Tên nhân viên thực hiện',
  })
  createdByName!: string;

  @Column({
    type: 'varchar',
    length: 45,
    nullable: true,
    comment: 'IP địa chỉ thực hiện',
  })
  ipAddress!: string;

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
  get direction(): string {
    return this.quantity > 0 ? 'Nhập' : 'Xuất';
  }
}
