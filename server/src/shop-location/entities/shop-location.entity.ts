import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum ShopStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  TEMPORARILY_CLOSED = 'temporarily_closed',
}

export enum ShopType {
  MAIN_WAREHOUSE = 'main_warehouse',
  BRANCH = 'branch',
  PICKUP_POINT = 'pickup_point',
  PARTNER = 'partner',
}

@Entity('shop_locations')
export class ShopLocation {
  @PrimaryGeneratedColumn({ type: 'bigint', comment: 'ID cửa hàng' })
  id!: number;

  @Column({ type: 'varchar', length: 255, comment: 'Tên cửa hàng' })
  name!: string;

  @Index('idx_shop_code')
  @Column({ type: 'varchar', length: 50, unique: true, comment: 'Mã cửa hàng' })
  code!: string;

  @ApiPropertyOptional({
    enum: ShopType,
    enumName: 'ShopType', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: ShopType, default: ShopType.BRANCH })
  type!: ShopType;

  @ApiPropertyOptional({
    enum: ShopStatus,
    enumName: 'ShopStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: ShopStatus, default: ShopStatus.ACTIVE })
  status!: ShopStatus;

  // ─── Địa chỉ ─────────────────────────────────────────────────────────────
  @Column({ type: 'varchar', length: 500, comment: 'Số nhà, đường/phố' })
  streetAddress!: string;

  @Column({ type: 'varchar', length: 255, comment: 'Phường/Xã' })
  ward!: string;

  @Column({ type: 'varchar', length: 255, comment: 'Quận/Huyện' })
  district!: string;

  @Column({ type: 'varchar', length: 255, comment: 'Tỉnh/Thành phố' })
  city!: string;

  @Column({
    type: 'varchar',
    length: 10,
    nullable: true,
    comment: 'Mã tỉnh thành',
  })
  cityCode!: string;

  @Column({ type: 'text', nullable: true, comment: 'Địa chỉ đầy đủ' })
  fullAddress!: string;

  // ─── GPS ─────────────────────────────────────────────────────────────────
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 8,
    comment: 'Vĩ độ (latitude)',
  })
  latitude!: number;

  @Column({
    type: 'decimal',
    precision: 11,
    scale: 8,
    comment: 'Kinh độ (longitude)',
  })
  longitude!: number;

  // ─── Liên hệ ─────────────────────────────────────────────────────────────
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email!: string;

  // ─── Giờ hoạt động ───────────────────────────────────────────────────────
  @Column({ type: 'time', default: '08:00' })
  openTime!: string;

  @Column({ type: 'time', default: '21:00' })
  closeTime!: string;

  @Column({ type: 'simple-array', default: '1,2,3,4,5,6,7' })
  workingDays!: number[];

  // ─── Vận chuyển ──────────────────────────────────────────────────────────
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 50,
    comment: 'Bán kính phục vụ tối đa (km)',
  })
  maxDeliveryRadius!: number;

  @Column({ type: 'boolean', default: true })
  supportsDelivery!: boolean;

  @Column({ type: 'boolean', default: true })
  supportsPickup!: boolean;

  @Column({
    type: 'integer',
    default: 0,
    comment: 'Phụ phí vận chuyển riêng (VNĐ)',
  })
  shippingFeeAdjustment!: number;

  // ─── Thống kê ────────────────────────────────────────────────────────────
  @Column({ type: 'integer', default: 0 })
  totalOrders!: number;

  @Column({ type: 'decimal', precision: 2, scale: 1, default: 0 })
  averageRating!: number;

  @Column({ type: 'text', nullable: true })
  notes!: string;

  @Column({ type: 'simple-array', nullable: true })
  tags!: string[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  get isOpen(): boolean {
    const now = new Date();
    const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const isWorkingDay = this.workingDays.includes(dayOfWeek);
    const isWorkingHour =
      currentTime >= this.openTime && currentTime <= this.closeTime;
    return this.status === ShopStatus.ACTIVE && isWorkingDay && isWorkingHour;
  }
}
