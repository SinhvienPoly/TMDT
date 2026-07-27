import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum ShippingStatus {
  PENDING = 'pending', // Chờ lấy hàng
  PICKED_UP = 'picked_up', // Đã lấy hàng
  IN_TRANSIT = 'in_transit', // Đang vận chuyển
  DELIVERED = 'delivered', // Đã giao thành công
  FAILED = 'failed', // Giao thất bại
  RETURNING = 'returning', // Đang hoàn hàng
  RETURNED = 'returned', // Đã hoàn hàng về kho
}

export enum ShippingProvider {
  INTERNAL = 'internal',
  GIAO_HANG_NHANH = 'ghn',
  GIAO_HANG_TK = 'ghtk',
  VN_POST = 'vnpost',
  J_AND_T = 'jnt',
  VIETTEL_POST = 'viettelpost',
  GRAB_EXPRESS = 'grab_express',
  AHAMOVE = 'ahamove',
}

/**
 * Thông tin giao hàng của đơn
 * 1 đơn có thể có nhiều lần giao (giao lại sau khi thất bại)
 */
@Entity('order_shippings')
export class OrderShipping {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({ type: 'bigint' })
  orderId!: number;

  @ManyToOne(() => Order, (order) => order.shippings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order!: Order;

  @ApiPropertyOptional({
    enum: ShippingStatus,
    enumName: 'ShippingStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({
    type: 'enum',
    enum: ShippingStatus,
    default: ShippingStatus.PENDING,
  })
  status!: ShippingStatus;

  // ─── Đơn vị vận chuyển ───────────────────────────────────────────────────
  @ApiPropertyOptional({
    enum: ShippingProvider,
    enumName: 'ShippingProvider', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({
    type: 'enum',
    enum: ShippingProvider,
    default: ShippingProvider.INTERNAL,
  })
  provider!: ShippingProvider;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã vận đơn để tracking',
  })
  trackingCode!: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
    comment: 'Link tracking URL',
  })
  trackingUrl!: string;

  // ─── Địa chỉ nhận hàng (snapshot) ────────────────────────────────────────
  @Column({ type: 'varchar', length: 255, comment: 'Tên người nhận' })
  recipientName!: string;

  @Column({ type: 'varchar', length: 20, comment: 'SĐT người nhận' })
  recipientPhone!: string;

  @Column({ type: 'varchar', length: 500, comment: 'Địa chỉ giao hàng đầy đủ' })
  fullAddress!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  ward!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  district!: string;

  @Column({ type: 'varchar', length: 255 })
  city!: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 8,
    nullable: true,
    comment: 'Vĩ độ GPS điểm giao',
  })
  latitude!: number;

  @Column({
    type: 'decimal',
    precision: 11,
    scale: 8,
    nullable: true,
    comment: 'Kinh độ GPS điểm giao',
  })
  longitude!: number;

  // ─── Phí & Khoảng cách ───────────────────────────────────────────────────
  @Column({
    type: 'decimal',
    precision: 8,
    scale: 2,
    nullable: true,
    comment: 'Khoảng cách giao hàng (km)',
  })
  distanceKm!: number;

  @Column({ type: 'integer', default: 0, comment: 'Phí vận chuyển (VNĐ)' })
  shippingFee!: number;

  @Column({ type: 'integer', default: 0, comment: 'Phí thu hộ COD (VNĐ)' })
  codFee!: number;

  @Column({ type: 'bigint', default: 0, comment: 'Số tiền thu hộ COD (VNĐ)' })
  codAmount!: number;

  // ─── Thời gian ───────────────────────────────────────────────────────────
  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian dự kiến giao',
  })
  estimatedDeliveryAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian lấy hàng thực tế',
  })
  pickedUpAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian giao thực tế',
  })
  deliveredAt!: Date;

  @Column({ type: 'integer', nullable: true, comment: 'Số lần giao thất bại' })
  failedAttempts!: number;

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Lý do giao thất bại gần nhất',
  })
  failureReason!: string;

  @Column({ type: 'text', nullable: true })
  note!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
