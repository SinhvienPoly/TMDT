import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { ProductImage } from 'product-image/entities/product-image.entity';
import { Category } from 'category/entities/category.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum ProductStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  OUT_OF_STOCK = 'out_of_stock',
  DISCONTINUED = 'discontinued',
  COMING_SOON = 'coming_soon',
}

export enum ProductCondition {
  NEW = 'new',
  LIKE_NEW = 'like_new',
  GOOD = 'good',
  FAIR = 'fair',
}

@Entity()
export class Product {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  // ─── Thông tin cơ bản ────────────────────────────────────────────────────
  @Column({ type: 'varchar', length: 500 })
  name!: string;

  @Column({ type: 'varchar', length: 600, unique: true })
  slug!: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  sku!: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  barcode!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  brand!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  origin!: string;

  @ApiPropertyOptional({
    enum: ProductStatus,
    enumName: 'ProductStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({ type: 'enum', enum: ProductStatus, default: ProductStatus.DRAFT })
  status!: ProductStatus;

  @ApiPropertyOptional({
    enum: ProductCondition,
    enumName: 'ProductCondition', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @Column({
    type: 'enum',
    enum: ProductCondition,
    default: ProductCondition.NEW,
  })
  condition!: ProductCondition;

  // ─── Mô tả ───────────────────────────────────────────────────────────────
  @Column({ type: 'varchar', length: 1000, nullable: true })
  shortDescription!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ type: 'jsonb', nullable: true })
  specifications!: Record<string, string>;

  // ─── Giá (VNĐ) ───────────────────────────────────────────────────────────
  @Column({ type: 'integer', default: 0 })
  price!: number;

  @Column({ type: 'integer', nullable: true })
  salePrice!: number;

  @Column({ type: 'integer', default: 0 })
  costPrice!: number;

  @Column({ type: 'timestamptz', nullable: true })
  saleStartAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  saleEndAt!: Date;

  // ─── Kho hàng ────────────────────────────────────────────────────────────
  @Column({ type: 'integer', default: 0 })
  stockQuantity!: number;

  @Column({ type: 'integer', default: 0 })
  reservedQuantity!: number;

  @Column({ type: 'integer', default: 5 })
  lowStockThreshold!: number;

  @Column({ type: 'boolean', default: false })
  allowBackorder!: boolean;

  @Column({ type: 'integer', default: 1 })
  minPurchaseQty!: number;

  @Column({ type: 'integer', nullable: true })
  maxPurchaseQty!: number;

  // ─── Vật lý / Vận chuyển ─────────────────────────────────────────────────
  @Column({ type: 'integer', default: 0 })
  weightGram!: number;

  @Column({ type: 'decimal', precision: 6, scale: 2, nullable: true })
  lengthCm!: number;

  @Column({ type: 'decimal', precision: 6, scale: 2, nullable: true })
  widthCm!: number;

  @Column({ type: 'decimal', precision: 6, scale: 2, nullable: true })
  heightCm!: number;

  @Column({ type: 'boolean', default: false })
  isBulky!: boolean;

  @Column({ type: 'boolean', default: false })
  requiresSpecialHandling!: boolean;

  // ─── SEO & Marketing ──────────────────────────────────────────────────────
  @Column({ type: 'varchar', length: 255, nullable: true })
  metaTitle!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  metaDescription!: string;

  @Column({ type: 'simple-array', nullable: true })
  tags!: string[];

  @Column({ type: 'boolean', default: false })
  isFeatured!: boolean;

  @Column({ type: 'boolean', default: true })
  isNew!: boolean;

  // ─── Đánh giá ────────────────────────────────────────────────────────────
  @Column({ type: 'decimal', precision: 2, scale: 1, default: 0 })
  averageRating!: number;

  @Column({ type: 'integer', default: 0 })
  reviewCount!: number;

  @Column({ type: 'integer', default: 0 })
  soldCount!: number;

  @Column({ type: 'integer', default: 0 })
  viewCount!: number;

  // ─── Quan hệ ─────────────────────────────────────────────────────────────
  @Column({ type: 'bigint', nullable: true })
  categoryId!: number;

  @ManyToOne(() => Category, { nullable: true, eager: false })
  @JoinColumn({ name: 'categoryId' })
  category!: Category;

  @Column({ type: 'bigint', nullable: true })
  shopLocationId?: number;

  @OneToMany(() => ProductVariant, (v) => v.product)
  variants!: ProductVariant[];

  @OneToMany(() => ProductImage, (i) => i.product, {
    cascade: true,
    eager: false,
  })
  images?: ProductImage[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt!: Date;

  // ─── Computed (không lưu DB, không xuất Swagger) ──────────────────────────
  get effectivePrice(): number {
    if (!this.salePrice) return this.price;
    const now = new Date();
    const inSale =
      (!this.saleStartAt || now >= this.saleStartAt) &&
      (!this.saleEndAt || now <= this.saleEndAt);
    return inSale ? this.salePrice : this.price;
  }
  get discountPercent(): number {
    if (!this.salePrice || this.salePrice >= this.price) return 0;
    return Math.round(((this.price - this.salePrice) / this.price) * 100);
  }
  get availableStock(): number {
    return Math.max(0, this.stockQuantity - this.reservedQuantity);
  }
  get weightKg(): number {
    return this.weightGram / 1000;
  }
  get isLowStock(): boolean {
    return (
      this.availableStock > 0 && this.availableStock <= this.lowStockThreshold
    );
  }
}
