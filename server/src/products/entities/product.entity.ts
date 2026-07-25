import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  // ─── Thông tin cơ bản ────────────────────────────────────────────────────
  @ApiProperty({ example: 'Áo phông nam Uniqlo Cotton Premium' })
  @Column({ type: 'varchar', length: 500 })
  name!: string;

  @ApiProperty({ example: 'ao-phong-nam-uniqlo-cotton-premium' })
  @Column({ type: 'varchar', length: 600, unique: true })
  slug!: string;

  @ApiProperty({ example: 'UNQ-TS-001' })
  @Column({ type: 'varchar', length: 100, unique: true })
  sku!: string;

  @ApiPropertyOptional({ example: '8934563145012' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  barcode!: string;

  @ApiPropertyOptional({ example: 'Uniqlo' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  brand!: string;

  @ApiPropertyOptional({ example: 'Nhật Bản' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  origin!: string;

  @ApiProperty({ enum: ProductStatus, example: ProductStatus.ACTIVE })
  @Column({ type: 'enum', enum: ProductStatus, default: ProductStatus.DRAFT })
  status!: ProductStatus;

  @ApiProperty({ enum: ProductCondition, example: ProductCondition.NEW })
  @Column({
    type: 'enum',
    enum: ProductCondition,
    default: ProductCondition.NEW,
  })
  condition!: ProductCondition;

  // ─── Mô tả ───────────────────────────────────────────────────────────────
  @ApiPropertyOptional({ example: 'Áo phông cotton 100%, thoáng mát' })
  @Column({ type: 'varchar', length: 1000, nullable: true })
  shortDescription!: string;

  @ApiPropertyOptional({ example: '<p>Chất liệu cotton...</p>' })
  @Column({ type: 'text', nullable: true })
  description!: string;

  @ApiPropertyOptional({
    example: { 'Chất liệu': 'Cotton 100%', 'Kiểu dáng': 'Regular fit' },
  })
  @Column({ type: 'jsonb', nullable: true })
  specifications!: Record<string, string>;

  // ─── Giá (VNĐ) ───────────────────────────────────────────────────────────
  @ApiProperty({ example: 350000, description: 'Giá gốc (VNĐ)' })
  @Column({ type: 'integer', default: 0 })
  price!: number;

  @ApiPropertyOptional({ example: 299000, description: 'Giá khuyến mãi (VNĐ)' })
  @Column({ type: 'integer', nullable: true })
  salePrice!: number;

  @ApiPropertyOptional({ example: 180000, description: 'Giá nhập/vốn (VNĐ)' })
  @Column({ type: 'integer', default: 0 })
  costPrice!: number;

  @ApiPropertyOptional({ example: '2025-06-01T00:00:00Z' })
  @Column({ type: 'timestamptz', nullable: true })
  saleStartAt!: Date;

  @ApiPropertyOptional({ example: '2025-06-30T23:59:59Z' })
  @Column({ type: 'timestamptz', nullable: true })
  saleEndAt!: Date;

  // ─── Kho hàng ────────────────────────────────────────────────────────────
  @ApiProperty({ example: 150 })
  @Column({ type: 'integer', default: 0 })
  stockQuantity!: number;

  @ApiProperty({ example: 5 })
  @Column({ type: 'integer', default: 0 })
  reservedQuantity!: number;

  @ApiProperty({ example: 10 })
  @Column({ type: 'integer', default: 5 })
  lowStockThreshold!: number;

  @ApiProperty({ example: false })
  @Column({ type: 'boolean', default: false })
  allowBackorder!: boolean;

  @ApiProperty({ example: 1 })
  @Column({ type: 'integer', default: 1 })
  minPurchaseQty!: number;

  @ApiPropertyOptional({ example: 10 })
  @Column({ type: 'integer', nullable: true })
  maxPurchaseQty!: number;

  // ─── Vật lý / Vận chuyển ─────────────────────────────────────────────────
  @ApiProperty({ example: 250, description: 'Trọng lượng (gram)' })
  @Column({ type: 'integer', default: 0 })
  weightGram!: number;

  @ApiPropertyOptional({ example: 30 })
  @Column({ type: 'decimal', precision: 6, scale: 2, nullable: true })
  lengthCm!: number;

  @ApiPropertyOptional({ example: 25 })
  @Column({ type: 'decimal', precision: 6, scale: 2, nullable: true })
  widthCm!: number;

  @ApiPropertyOptional({ example: 5 })
  @Column({ type: 'decimal', precision: 6, scale: 2, nullable: true })
  heightCm!: number;

  @ApiProperty({ example: false })
  @Column({ type: 'boolean', default: false })
  isBulky!: boolean;

  @ApiProperty({ example: false })
  @Column({ type: 'boolean', default: false })
  requiresSpecialHandling!: boolean;

  // ─── SEO & Marketing ──────────────────────────────────────────────────────
  @ApiPropertyOptional({ example: 'Áo phông Uniqlo nam | TMDT Vietnam' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  metaTitle!: string;

  @ApiPropertyOptional({ example: 'Mua áo phông Uniqlo chính hãng...' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  metaDescription!: string;

  @ApiPropertyOptional({ example: ['áo phông', 'nam', 'cotton', 'uniqlo'] })
  @Column({ type: 'simple-array', nullable: true })
  tags!: string[];

  @ApiProperty({ example: false })
  @Column({ type: 'boolean', default: false })
  isFeatured!: boolean;

  @ApiProperty({ example: true })
  @Column({ type: 'boolean', default: true })
  isNew!: boolean;

  // ─── Đánh giá ────────────────────────────────────────────────────────────
  @ApiProperty({ example: 4.7 })
  @Column({ type: 'decimal', precision: 2, scale: 1, default: 0 })
  averageRating!: number;

  @ApiProperty({ example: 312 })
  @Column({ type: 'integer', default: 0 })
  reviewCount!: number;

  @ApiProperty({ example: 1540 })
  @Column({ type: 'integer', default: 0 })
  soldCount!: number;

  @ApiProperty({ example: 8900 })
  @Column({ type: 'integer', default: 0 })
  viewCount!: number;

  // ─── Quan hệ ─────────────────────────────────────────────────────────────
  @ApiPropertyOptional({ example: 3 })
  @Column({ type: 'bigint', nullable: true })
  categoryId!: number;

  @ApiPropertyOptional({ type: () => Category })
  @ManyToOne(() => Category, { nullable: true, eager: false })
  @JoinColumn({ name: 'categoryId' })
  category!: Category;

  @ApiPropertyOptional({ example: 1 })
  @Column({ type: 'bigint', nullable: true })
  shopLocationId!: number;

  // @ApiPropertyOptional({ type: () => ProductVariant, isArray: true })
  @OneToMany(() => ProductVariant, (v) => v.product)
  variants!: ProductVariant[];

  // @ApiPropertyOptional({ type: () => ProductImage, isArray: true })
  @OneToMany(() => ProductImage, (i) => i.product, {
    cascade: true,
    eager: false,
  })
  images?: ProductImage[];

  @ApiProperty()
  @CreateDateColumn()
  createdAt!: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt!: Date;

  @ApiPropertyOptional()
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
