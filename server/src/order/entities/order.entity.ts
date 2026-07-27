import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';
import { OrderItem } from './order-item.entity';
import { OrderStatusHistory } from './order-status-history.entity';
import { OrderPayment } from './order-payment.entity';
import { OrderShipping } from './order-shipping.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum OrderStatus {
  PENDING = 'pending', // Chờ xác nhận
  CONFIRMED = 'confirmed', // Đã xác nhận
  PROCESSING = 'processing', // Đang chuẩn bị hàng
  READY_TO_SHIP = 'ready_to_ship', // Sẵn sàng giao
  SHIPPING = 'shipping', // Đang giao hàng
  DELIVERED = 'delivered', // Đã giao thành công
  CANCELLED = 'cancelled', // Đã huỷ
  RETURN_REQUESTED = 'return_requested', // Khách yêu cầu trả hàng
  RETURNING = 'returning', // Đang hoàn trả
  RETURNED = 'returned', // Đã hoàn trả xong
  REFUNDED = 'refunded', // Đã hoàn tiền
}

export enum OrderChannel {
  WEBSITE = 'website',
  MOBILE_APP = 'mobile_app',
  POS = 'pos', // Bán tại quầy
  PHONE = 'phone',
  ZALO = 'zalo',
  FACEBOOK = 'facebook',
}

export enum PaymentStatus {
  UNPAID = 'unpaid',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
  REFUNDING = 'refunding',
  REFUNDED = 'refunded',
}

/**
 * Entity đơn hàng chính
 *
 * Quan hệ:
 *   Order → OrderItem[]          : danh sách sản phẩm
 *   Order → OrderShipping        : thông tin giao hàng
 *   Order → OrderPayment[]       : lịch sử thanh toán
 *   Order → OrderStatusHistory[] : lịch sử trạng thái
 */
@Entity('orders')
@Check('"totalAmount" >= 0')
@Check('"paidAmount" >= 0')
export class Order {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
    comment: 'Mã đơn hàng (VD: ORD-20250425-001)',
  })
  code!: string;

  // ─── Khách hàng ──────────────────────────────────────────────────────────
  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID khách hàng (null = khách vãng lai)',
  })
  customerId!: number;

  @Column({ type: 'varchar', length: 255, comment: 'Tên người đặt hàng' })
  customerName!: string;

  @Column({ type: 'varchar', length: 20, comment: 'SĐT người đặt' })
  customerPhone!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Email người đặt',
  })
  customerEmail!: string;

  // ─── Trạng thái ──────────────────────────────────────────────────────────
  @ApiPropertyOptional({
    enum: OrderStatus,
    enumName: 'OrderStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status!: OrderStatus;

  @ApiPropertyOptional({
    enum: PaymentStatus,
    enumName: 'PaymentStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.UNPAID })
  paymentStatus!: PaymentStatus;

  @ApiPropertyOptional({
    enum: OrderChannel,
    enumName: 'OrderChannel', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: OrderChannel, default: OrderChannel.WEBSITE })
  channel!: OrderChannel;

  // ─── Kho xử lý ───────────────────────────────────────────────────────────
  @Column({ type: 'bigint', nullable: true, comment: 'Kho/cửa hàng xử lý đơn' })
  shopLocationId?: number;

  @ManyToOne(() => ShopLocation, { nullable: true, eager: false })
  @JoinColumn({ name: 'shopLocationId' })
  shopLocation?: ShopLocation;

  // ─── Tiền hàng (VNĐ) ─────────────────────────────────────────────────────
  @Column({
    type: 'bigint',
    default: 0,
    comment: 'Tổng tiền hàng trước giảm giá (VNĐ)',
  })
  subtotal!: number;

  @Column({ type: 'integer', default: 0, comment: 'Giảm giá toàn đơn (VNĐ)' })
  discountAmount!: number;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
    comment: 'Mã coupon đã dùng',
  })
  couponCode!: string;

  @Column({ type: 'integer', default: 0, comment: 'Giảm từ coupon (VNĐ)' })
  couponDiscount!: number;

  @Column({ type: 'integer', default: 0, comment: 'Phí vận chuyển (VNĐ)' })
  shippingFee!: number;

  @Column({ type: 'integer', default: 0, comment: 'Thuế VAT (VNĐ)' })
  taxAmount!: number;

  @Column({
    type: 'bigint',
    default: 0,
    comment: 'Tổng thanh toán (VNĐ) = subtotal - discount + ship + tax',
  })
  totalAmount!: number;

  @Column({ type: 'bigint', default: 0, comment: 'Đã thanh toán (VNĐ)' })
  paidAmount!: number;

  // ─── Thời gian ───────────────────────────────────────────────────────────
  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian xác nhận đơn',
  })
  confirmedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian giao cho đơn vị ship',
  })
  shippedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian giao thành công',
  })
  deliveredAt!: Date;

  @Column({ type: 'timestamptz', nullable: true, comment: 'Thời gian huỷ đơn' })
  cancelledAt!: Date;

  // ─── Ghi chú ─────────────────────────────────────────────────────────────
  @Column({ type: 'text', nullable: true, comment: 'Ghi chú của khách hàng' })
  customerNote!: string;

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Ghi chú nội bộ (nhân viên)',
  })
  internalNote!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Lý do huỷ',
  })
  cancelReason!: string;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID nhân viên tạo/xử lý đơn',
  })
  assignedTo!: number;

  // ─── Quan hệ ─────────────────────────────────────────────────────────────
  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
    eager: false,
  })
  items!: OrderItem[];

  @OneToMany(() => OrderStatusHistory, (h) => h.order, {
    cascade: true,
    eager: false,
  })
  statusHistory!: OrderStatusHistory[];

  @OneToMany(() => OrderPayment, (p) => p.order, {
    cascade: true,
    eager: false,
  })
  payments!: OrderPayment[];

  @OneToMany(() => OrderShipping, (s) => s.order, {
    cascade: true,
    eager: false,
  })
  shippings!: OrderShipping[];

  @CreateDateColumn({ comment: 'Thời gian đặt hàng' })
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt!: Date;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get remainingAmount(): number {
    return Math.max(0, this.totalAmount - this.paidAmount);
  }

  get isPaid(): boolean {
    return this.paidAmount >= this.totalAmount;
  }

  get isCancellable(): boolean {
    return [OrderStatus.PENDING, OrderStatus.CONFIRMED].includes(this.status);
  }

  get isCompleted(): boolean {
    return [OrderStatus.DELIVERED, OrderStatus.REFUNDED].includes(this.status);
  }
}
