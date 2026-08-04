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
} from 'typeorm';
import { ShopLocation } from 'shop-location/entities/shop-location.entity';
import { StockTransferItem } from './stock-transfer-item.entity';

export enum TransferStatus {
  DRAFT = 'draft', // Bản nháp
  REQUESTED = 'requested', // Đã yêu cầu, chờ duyệt
  APPROVED = 'approved', // Đã duyệt, chờ xuất kho
  SHIPPING = 'shipping', // Đang vận chuyển
  RECEIVED = 'received', // Kho đích đã nhận đủ
  CANCELLED = 'cancelled', // Đã huỷ
}

export enum TransferPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

/**
 * Phiếu chuyển kho — chuyển hàng giữa các ShopLocation
 *
 * Luồng: DRAFT → REQUESTED → APPROVED → SHIPPING → RECEIVED
 *        Bất kỳ bước nào → CANCELLED
 *
 * Giao dịch kho được tạo tự động:
 *   - APPROVED  + ship:    TRANSFER_OUT  tại fromShop
 *   - SHIPPING  + receive: TRANSFER_IN   tại toShop
 */
@Entity('stock_transfers')
export class StockTransfer {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Index('idx_transfer_code', { unique: true })
  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
    comment: 'Mã phiếu chuyển (ST-20250425-001)',
  })
  code!: string;

  @Column({ type: 'enum', enum: TransferStatus, default: TransferStatus.DRAFT })
  status!: TransferStatus;

  @Column({
    type: 'enum',
    enum: TransferPriority,
    default: TransferPriority.NORMAL,
  })
  priority!: TransferPriority;

  // ─── Kho nguồn & đích ────────────────────────────────────────────────────
  @Column({ type: 'bigint', comment: 'Kho xuất hàng' })
  fromShopId!: number;

  @ManyToOne(() => ShopLocation, { eager: false })
  @JoinColumn({ name: 'fromShopId' })
  fromShop!: ShopLocation;

  @Column({ type: 'bigint', comment: 'Kho nhận hàng' })
  toShopId!: number;

  @ManyToOne(() => ShopLocation, { eager: false })
  @JoinColumn({ name: 'toShopId' })
  toShop!: ShopLocation;

  // ─── Lý do ───────────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Lý do chuyển kho',
  })
  reason!: string;

  @Column({ type: 'text', nullable: true, comment: 'Ghi chú chi tiết' })
  note!: string;

  // ─── Vận chuyển ──────────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Đơn vị vận chuyển nội bộ',
  })
  carrier!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    comment: 'Mã vận đơn',
  })
  trackingCode!: string;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Chi phí vận chuyển nội bộ (VNĐ)',
  })
  transferCost!: number;

  // ─── Thời gian ───────────────────────────────────────────────────────────
  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Ngày dự kiến chuyển',
  })
  expectedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian xuất khỏi kho nguồn',
  })
  shippedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian kho đích nhận được',
  })
  receivedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true, comment: 'Thời gian huỷ' })
  cancelledAt!: Date;

  // ─── Phê duyệt ───────────────────────────────────────────────────────────
  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên tạo phiếu' })
  createdBy!: number;

  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên duyệt' })
  approvedBy!: number;

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt!: Date;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Lý do huỷ',
  })
  cancelReason!: string;

  // ─── Quan hệ ─────────────────────────────────────────────────────────────
  @OneToMany(() => StockTransferItem, (item) => item.stockTransfer, {
    cascade: true,
    eager: false,
  })
  items!: StockTransferItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get isShippable(): boolean {
    return this.status === TransferStatus.APPROVED;
  }
  get isReceivable(): boolean {
    return this.status === TransferStatus.SHIPPING;
  }
  get isCancellable(): boolean {
    return [
      TransferStatus.DRAFT,
      TransferStatus.REQUESTED,
      TransferStatus.APPROVED,
    ].includes(this.status);
  }
}
