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
import { StocktakeItem } from './stocktake-item.entity';

export enum StocktakeStatus {
  DRAFT = 'draft', // Đang tạo, chưa bắt đầu đếm
  IN_PROGRESS = 'in_progress', // Đang kiểm đếm
  REVIEWING = 'reviewing', // Đang xét duyệt chênh lệch
  COMPLETED = 'completed', // Hoàn thành, tồn kho đã điều chỉnh
  CANCELLED = 'cancelled', // Huỷ bỏ
}

export enum StocktakeType {
  FULL = 'full', // Kiểm kê toàn bộ kho
  PARTIAL = 'partial', // Kiểm kê một phần (theo danh mục, kệ...)
  CYCLE = 'cycle', // Kiểm kê luân phiên định kỳ
  SPOT_CHECK = 'spot_check', // Kiểm tra đột xuất
}

/**
 * Phiếu kiểm kê kho — đối chiếu tồn kho thực tế vs hệ thống
 *
 * Luồng: DRAFT → IN_PROGRESS → REVIEWING → COMPLETED
 *        Bất kỳ bước nào trước COMPLETED → CANCELLED
 *
 * Khi COMPLETE: tự động tạo ADJUSTMENT_IN / ADJUSTMENT_OUT cho từng chênh lệch
 */
@Entity('stocktakes')
export class Stocktake {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Index('idx_stocktake_code', { unique: true })
  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
    comment: 'Mã phiếu kiểm kê (SK-20250425-001)',
  })
  code!: string;

  @Column({
    type: 'enum',
    enum: StocktakeStatus,
    default: StocktakeStatus.DRAFT,
  })
  status!: StocktakeStatus;

  @Column({ type: 'enum', enum: StocktakeType, default: StocktakeType.FULL })
  type!: StocktakeType;

  // ─── Kho kiểm kê ─────────────────────────────────────────────────────────
  @Column({ type: 'bigint' })
  shopLocationId!: number;

  @ManyToOne(() => ShopLocation, { eager: false })
  @JoinColumn({ name: 'shopLocationId' })
  shopLocation!: ShopLocation;

  // ─── Phạm vi kiểm kê ─────────────────────────────────────────────────────
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Khu vực / kệ được kiểm (khi type=partial/cycle)',
  })
  scopeDescription!: string;

  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Danh sách categoryId được kiểm',
  })
  categoryIds!: number[];

  // ─── Thống kê lệch ───────────────────────────────────────────────────────
  @Column({ type: 'integer', default: 0, comment: 'Tổng số dòng kiểm kê' })
  totalItems!: number;

  @Column({ type: 'integer', default: 0, comment: 'Số dòng có chênh lệch' })
  discrepancyItems!: number;

  @Column({ type: 'integer', default: 0, comment: 'Số dòng thừa hàng' })
  surplusItems!: number;

  @Column({ type: 'integer', default: 0, comment: 'Số dòng thiếu hàng' })
  shortageItems!: number;

  @Column({
    type: 'bigint',
    default: 0,
    comment: 'Tổng giá trị chênh lệch (VNĐ, có thể âm)',
  })
  totalDiscrepancyValue!: number;

  // ─── Thời gian ───────────────────────────────────────────────────────────
  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian bắt đầu đếm hàng',
  })
  startedAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: 'Thời gian hoàn thành kiểm kê',
  })
  completedAt!: Date;

  // ─── Nhân sự ─────────────────────────────────────────────────────────────
  @Column({ type: 'bigint', nullable: true, comment: 'ID nhân viên tạo phiếu' })
  createdBy!: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Tên nhân viên tạo',
  })
  createdByName!: string;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID nhân viên xét duyệt chênh lệch',
  })
  reviewedBy!: number;

  @Column({
    type: 'bigint',
    nullable: true,
    comment: 'ID nhân viên xác nhận hoàn thành',
  })
  completedBy!: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'Tên nhân viên hoàn thành',
  })
  completedByName!: string;

  // ─── Metadata ────────────────────────────────────────────────────────────
  @Column({ type: 'text', nullable: true, comment: 'Ghi chú chung' })
  note!: string;

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Ghi chú của người xét duyệt',
  })
  reviewNote!: string;

  // ─── Quan hệ ─────────────────────────────────────────────────────────────
  @OneToMany(() => StocktakeItem, (item) => item.stocktake, {
    cascade: true,
    eager: false,
  })
  items!: StocktakeItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // ─── Computed ─────────────────────────────────────────────────────────────
  get accuracyRate(): number {
    if (!this.totalItems) return 100;
    return Math.round(
      ((this.totalItems - this.discrepancyItems) / this.totalItems) * 100,
    );
  }

  get isEditable(): boolean {
    return [StocktakeStatus.DRAFT, StocktakeStatus.IN_PROGRESS].includes(
      this.status,
    );
  }
}
