import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { OrderReturn } from './order-return.entity';
import { OrderItem } from './order-item.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum ReturnItemCondition {
  SEALED = 'sealed', // Còn nguyên seal
  GOOD = 'good', // Còn tốt, chưa dùng
  USED = 'used', // Đã qua sử dụng
  DAMAGED = 'damaged', // Bị hỏng
  DEFECTIVE = 'defective', // Lỗi hàng
}

/**
 * Từng dòng sản phẩm trong yêu cầu trả hàng
 */
@Entity('order_return_items')
@Check('"quantityReturned" > 0')
export class OrderReturnItem {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({ type: 'bigint' })
  orderReturnId!: number;

  @ManyToOne(() => OrderReturn, (r) => r.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderReturnId' })
  orderReturn!: OrderReturn;

  @Column({ type: 'bigint' })
  orderItemId!: number;

  @ManyToOne(() => OrderItem, { eager: false })
  @JoinColumn({ name: 'orderItemId' })
  orderItem!: OrderItem;

  @Column({ type: 'integer', comment: 'Số lượng trả' })
  quantityReturned!: number;

  @Column({ type: 'integer', default: 0, comment: 'Số lượng đã nhận về kho' })
  quantityReceived!: number;

  @ApiPropertyOptional({
    enum: ReturnItemCondition,
    enumName: 'ReturnItemCondition', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({
    type: 'enum',
    enum: ReturnItemCondition,
    nullable: true,
    comment: 'Tình trạng hàng nhận về',
  })
  condition!: ReturnItemCondition;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Hoàn tiền cho dòng này (VNĐ)',
  })
  refundAmount!: number;

  @Column({ type: 'text', nullable: true, comment: 'Ghi chú kiểm tra hàng' })
  inspectionNote?: string;
}
