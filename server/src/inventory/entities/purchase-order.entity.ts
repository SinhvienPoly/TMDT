import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  Index,
  Check,
} from 'typeorm';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';
import { PurchaseOrderItem } from './purchase-order-item.entity';

export enum PurchaseOrderStatus {
  DRAFT = 'draft', // Bản nháp
  ORDERED = 'ordered', // Đã đặt NCC, chờ giao
  PARTIAL = 'partial', // Nhận được một phần
  RECEIVED = 'received', // Đã nhận đủ
  CANCELLED = 'cancelled', // Đã huỷ
}

export enum PurchasePaymentStatus {
  UNPAID = 'unpaid',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
}

/**
 * Phiếu nhập hàng từ nhà cung cấp (Purchase Order)
 *
 * Luồng: DRAFT → ORDERED → (PARTIAL) → RECEIVED
 *        Bất kỳ bước nào → CANCELLED
 */
@Entity('purchase_orders')
@Check('"totalAmount" >= 0')
@Check('"paidAmount" >= 0')
export class PurchaseOrder {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Index('idx_po_code', { unique: true })
  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
    comment: 'Mã phiếu nhập (PO-20250425-001)',
  })
  code!: string;

  @Column({
    type: 'enum',
    enum: PurchaseOrderStatus,
    default: PurchaseOrderStatus.DRAFT,
  })
  status!: PurchaseOrderStatus;

  @Column({
    type: 'enum',
    enum: PurchasePaymentStatus,
    default: PurchasePaymentStatus.UNPAID,
    comment: 'Trạng thái thanh toán với NCC',
  })
  paymentStatus!: PurchasePaymentStatus;

  // ─── Nhà cung cấp ────────────────────────────────────────────────────────
  @Column({ type: 'varchar', length: 255, comment: 'Tên nhà cung cấp' })
  supplierName!: string;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
    comment: 'SĐT nhà cung cấp',
  })
  supplierPhone!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Email nhà cung cấp',
  })
  supplierEmail!: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
    comment: 'Địa chỉ nhà cung cấp',
  })
  supplierAddress!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã số thuế nhà cung cấp',
  })
  supplierTaxCode!: string;

  // ─── Kho nhận ────────────────────────────────────────────────────────────
  @Column({ type: 'bigint', comment: 'Kho nhận hàng' })
  shopLocationId!: number;

  @ManyToOne(() => ShopLocation, { eager: false })
  @JoinColumn({ name: 'shopLocationId' })
  shopLocation!: ShopLocation;

  // ─── Tiền (VNĐ) ──────────────────────────────────────────────────────────
  @Column({
    type: 'bigint',
    default: 0,
    comment: 'Tổng tiền hàng trước chiết khấu (VNĐ)',
  })
  subtotal!: number;

  @Column({ type: 'integer', default: 0, comment: 'Chiết khấu toàn đơn (VNĐ)' })
  discountAmount!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Phí vận chuyển hàng về kho (VNĐ)',
  })
  shippingCost!: number;

  @Column({ type: 'integer', default: 0, comment: 'Thuế VAT (VNĐ)' })
  taxAmount!: number;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Chi phí khác (bốc vác, lưu kho...) (VNĐ)',
  })
  otherCosts!: number;

  @Column({
    type: 'bigint',
    default: 0,
    comment:
      'Tổng phải thanh toán = subtotal - discount + ship + tax + other (VNĐ)',
  })
  totalAmount!: number;

  @Column({
    type: 'bigint',
    default: 0,
    comment: 'Đã thanh toán cho NCC (VNĐ)',
  })
  paidAmount!: number;

  // ─── Thời gian ───────────────────────────────────────────────────────────
  @Column({ type: 'timestamptz', nullable: true, comment: 'Ngày đặt hàng NCC' })
  orderedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Ngày dự kiến nhận hàng',
  })
  expectedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Ngày nhận hàng thực tế',
  })
  receivedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true, comment: 'Ngày huỷ đơn' })
  cancelledAt!: Date;

  // ─── Vận chuyển ──────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã vận đơn hàng từ NCC',
  })
  trackingCode!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Đơn vị vận chuyển',
  })
  carrier!: string;

  // ─── Metadata ────────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Điều khoản thanh toán (NET30, COD...)',
  })
  paymentTerms!: string;

  @Column({ type: 'text', nullable: true, comment: 'Ghi chú nội bộ' })
  note!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Lý do huỷ',
  })
  cancelReason!: string;

  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên tạo phiếu' })
  createdBy!: number;

  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên duyệt' })
  approvedBy!: number;

  @Column({ type: 'timestamptz', nullable: true, comment: 'Thời gian duyệt' })
  approvedAt!: Date;

  // ─── Quan hệ ─────────────────────────────────────────────────────────────
  @OneToMany(() => PurchaseOrderItem, (item) => item.purchaseOrder, {
    cascade: true,
    eager: false,
  })
  items!: PurchaseOrderItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get remainingAmount(): number {
    return this.totalAmount - this.paidAmount;
  }
  get isPaid(): boolean {
    return this.paidAmount >= this.totalAmount;
  }
  get isCancellable(): boolean {
    return [PurchaseOrderStatus.DRAFT, PurchaseOrderStatus.ORDERED].includes(
      this.status,
    );
  }
  get isReceivable(): boolean {
    return [PurchaseOrderStatus.ORDERED, PurchaseOrderStatus.PARTIAL].includes(
      this.status,
    );
  }
}
