import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { Order } from './order.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum PaymentMethod {
  CASH = 'cash', // Tiền mặt
  COD = 'cod', // Thanh toán khi nhận hàng
  BANK_TRANSFER = 'bank_transfer', // Chuyển khoản ngân hàng
  MOMO = 'momo',
  ZALO_PAY = 'zalo_pay',
  VNPAY = 'vnpay',
  VIETQR = 'vietqr',
  CREDIT_CARD = 'credit_card',
  INSTALLMENT = 'installment', // Trả góp
}

export enum PaymentTransactionStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

/**
 * Lịch sử từng lần thanh toán của đơn hàng
 * 1 đơn có thể thanh toán nhiều lần (trả góp, thanh toán 1 phần)
 */
@Entity('order_payments')
@Check('"amount" > 0')
export class OrderPayment {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({ type: 'bigint' })
  orderId!: number;

  @ManyToOne(() => Order, (order) => order.payments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order!: Order;

  // ─── Phương thức thanh toán ───────────────────────────────────────────────
  @ApiPropertyOptional({
    enum: PaymentMethod,
    enumName: 'PaymentMethod', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: PaymentMethod })
  method!: PaymentMethod;

  @ApiPropertyOptional({
    enum: PaymentTransactionStatus,
    enumName: 'PaymentTransactionStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({
    type: 'enum',
    enum: PaymentTransactionStatus,
    default: PaymentTransactionStatus.PENDING,
  })
  status!: PaymentTransactionStatus;

  // ─── Số tiền (VNĐ) ───────────────────────────────────────────────────────
  @Column({ type: 'bigint', comment: 'Số tiền thanh toán (VNĐ)' })
  amount!: number;

  @Column({ type: 'bigint', default: 0, comment: 'Số tiền đã hoàn lại (VNĐ)' })
  refundedAmount!: number;

  // ─── Thông tin giao dịch ─────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Mã giao dịch từ cổng thanh toán',
  })
  transactionRef?: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Mã giao dịch phía ngân hàng',
  })
  bankTransactionId!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Ngân hàng / ví điện tử',
  })
  bankCode!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Số tài khoản / thẻ (đã ẩn)',
  })
  maskedAccount!: string;

  // ─── Thời gian ───────────────────────────────────────────────────────────
  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian giao dịch thành công',
  })
  paidAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian hoàn tiền',
  })
  refundedAt!: Date;

  // ─── Metadata ────────────────────────────────────────────────────────────
  @Column({
    type: 'jsonb',
    nullable: true,
    comment: 'Response thô từ cổng thanh toán',
  })
  gatewayResponse!: Record<string, any>;

  @Column({ type: 'text', nullable: true })
  note!: string;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID nhân viên ghi nhận (thanh toán thủ công)',
  })
  createdBy!: number;

  @CreateDateColumn()
  createdAt!: Date;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get netAmount(): number {
    return this.amount - this.refundedAmount;
  }

  get isSuccess(): boolean {
    return this.status === PaymentTransactionStatus.SUCCESS;
  }
}
