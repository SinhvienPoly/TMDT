import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { OrderReturnItem } from './order-return-item.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum ReturnStatus {
  REQUESTED = 'requested', // Khách yêu cầu
  REVIEWING = 'reviewing', // Đang xét duyệt
  APPROVED = 'approved', // Đã duyệt, chờ nhận hàng về
  REJECTED = 'rejected', // Từ chối
  RECEIVED = 'received', // Đã nhận hàng về kho
  REFUNDING = 'refunding', // Đang hoàn tiền
  COMPLETED = 'completed', // Hoàn tất
  CANCELLED = 'cancelled', // Huỷ yêu cầu
}

export enum ReturnReason {
  WRONG_ITEM = 'wrong_item', // Sai sản phẩm
  DAMAGED = 'damaged', // Hàng bị hỏng
  DEFECTIVE = 'defective', // Lỗi sản xuất
  NOT_AS_DESCRIBED = 'not_as_described', // Không đúng mô tả
  CHANGED_MIND = 'changed_mind', // Đổi ý
  SIZE_NOT_FIT = 'size_not_fit', // Không vừa size
  LATE_DELIVERY = 'late_delivery', // Giao hàng trễ
  OTHER = 'other',
}

export enum RefundMethod {
  ORIGINAL_PAYMENT = 'original_payment', // Hoàn về PTTT ban đầu
  BANK_TRANSFER = 'bank_transfer',
  STORE_CREDIT = 'store_credit', // Điểm/Ví cửa hàng
  CASH = 'cash',
}

/**
 * Yêu cầu trả hàng / hoàn tiền của đơn hàng
 */
@Entity('order_returns')
export class OrderReturn {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
    comment: 'Mã yêu cầu trả (RT-20250425-001)',
  })
  code!: string;

  @Column({ type: 'bigint' })
  orderId!: number;

  @ManyToOne(() => Order, { eager: false })
  @JoinColumn({ name: 'orderId' })
  order!: Order;

  @ApiPropertyOptional({
    enum: ReturnStatus,
    enumName: 'ReturnStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: ReturnStatus, default: ReturnStatus.REQUESTED })
  status!: ReturnStatus;

  @ApiPropertyOptional({
    enum: ReturnReason,
    enumName: 'ReturnReason', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: ReturnReason })
  reason!: ReturnReason;

  @Column({ type: 'text', nullable: true, comment: 'Mô tả chi tiết lý do' })
  reasonDetail!: string;

  // ─── Hình ảnh chứng minh ─────────────────────────────────────────────────
  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'URL ảnh/video chứng minh lỗi',
  })
  evidenceUrls!: string[];

  // ─── Hoàn tiền ───────────────────────────────────────────────────────────
  @Column({ type: 'bigint', default: 0, comment: 'Số tiền yêu cầu hoàn (VNĐ)' })
  requestedRefundAmount!: number;

  @Column({
    type: 'bigint',
    default: 0,
    comment: 'Số tiền được duyệt hoàn (VNĐ)',
  })
  approvedRefundAmount!: number;

  @ApiPropertyOptional({
    enum: RefundMethod,
    enumName: 'RefundMethod', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: RefundMethod, nullable: true })
  refundMethod!: RefundMethod;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Số TK ngân hàng nhận hoàn tiền',
  })
  refundBankAccount!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Tên ngân hàng',
  })
  refundBankName!: string;

  // ─── Xử lý ───────────────────────────────────────────────────────────────
  @Column({
    type: 'text',
    nullable: true,
    comment: 'Ghi chú từ nhân viên xử lý',
  })
  staffNote!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Lý do từ chối',
  })
  rejectionReason!: string;

  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên xét duyệt' })
  reviewedBy!: number;

  @Column({ type: 'timestamptz', nullable: true })
  reviewedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Hạn cuối gửi hàng về',
  })
  returnDeadline!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian nhận hàng về kho',
  })
  receivedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian hoàn tiền thành công',
  })
  refundedAt!: Date;

  // ─── Quan hệ ─────────────────────────────────────────────────────────────
  @OneToMany(() => OrderReturnItem, (item) => item.orderReturn, {
    cascade: true,
    eager: false,
  })
  items!: OrderReturnItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
