import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Lịch sử thay đổi trạng thái đơn hàng
 * Immutable — chỉ INSERT, không UPDATE/DELETE
 * Giúp kiểm tra đơn hàng đã đi qua các bước nào, ai làm, khi nào
 */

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

@Entity('order_status_histories')
export class OrderStatusHistory {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({ type: 'bigint' })
  orderId!: number;

  @ManyToOne(() => Order, (order) => order.statusHistory, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'orderId' })
  order!: Order;

  @ApiPropertyOptional({
    enum: OrderStatus,
    enumName: 'OrderStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({
    type: 'enum',
    enum: OrderStatus,
    nullable: true,
    comment: 'Trạng thái trước',
  })
  fromStatus?: OrderStatus | null;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    nullable: true,
    comment: 'Trạng thái sau',
  })
  toStatus!: OrderStatus | null;

  @Column({ type: 'text', nullable: true, comment: 'Lý do / mô tả thay đổi' })
  reason!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'IP địa chỉ thực hiện',
  })
  ipAddress!: string;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID nhân viên thực hiện (null = hệ thống tự động)',
  })
  createdBy!: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Tên người thực hiện',
  })
  createdByName!: string;

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: 'Metadata bổ sung (tracking code, ...)',
  })
  metadata!: Record<string, any>;

  @CreateDateColumn({ comment: 'Thời gian thay đổi' })
  createdAt!: Date;
}
