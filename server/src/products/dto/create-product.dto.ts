import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsInt,
  IsBoolean,
  IsNumber,
  IsArray,
  IsObject,
  Min,
  MaxLength,
  IsDateString,
  ValidateNested,
  IsPositive,
} from 'class-validator';
import { Type } from 'class-transformer';

import { ProductStatus, ProductCondition } from '../entities/product.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductVariantDto {
  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  colorHex?: string;

  @IsOptional()
  @IsString()
  size?: string;

  @IsOptional()
  @IsString()
  material?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  salePrice?: number;

  @IsOptional()
  @IsInt()
  priceAdjustment?: number;

  @IsInt()
  @Min(0)
  stockQuantity!: number;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  weightGram?: number;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, string>;
}

export class CreateProductDto {
  // ─── Bắt buộc ─────────────────────────────────────────────────────────
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  name!: string;

  @IsInt()
  @Min(0)
  price!: number;

  // ─── Tùy chọn ─────────────────────────────────────────────────────────
  @IsOptional()
  @IsString()
  @MaxLength(600)
  slug?: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  origin?: string;

  @ApiPropertyOptional({
    enum: ProductStatus,
    enumName: 'ProductStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @ApiPropertyOptional({
    enum: ProductCondition,
    enumName: 'ProductCondition', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @IsOptional()
  @IsEnum(ProductCondition)
  condition?: ProductCondition;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  shortDescription?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsObject()
  specifications?: Record<string, string>;

  // ─── Giá ──────────────────────────────────────────────────────────────
  @IsOptional()
  @IsInt()
  @Min(0)
  salePrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  costPrice?: number;

  @IsOptional()
  @IsDateString()
  saleStartAt?: string;

  @IsOptional()
  @IsDateString()
  saleEndAt?: string;

  // ─── Kho ──────────────────────────────────────────────────────────────
  @IsOptional()
  @IsInt()
  @Min(0)
  stockQuantity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  lowStockThreshold?: number;

  @IsOptional()
  @IsBoolean()
  allowBackorder?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  minPurchaseQty?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxPurchaseQty?: number;

  // ─── Vật lý ───────────────────────────────────────────────────────────
  @IsOptional()
  @IsInt()
  @Min(0)
  weightGram?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  lengthCm?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  widthCm?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  heightCm?: number;

  @IsOptional()
  @IsBoolean()
  isBulky?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresSpecialHandling?: boolean;

  // ─── SEO & Marketing ──────────────────────────────────────────────────
  @IsOptional()
  @IsString()
  @MaxLength(255)
  metaTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  metaDescription?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsBoolean()
  isNew?: boolean;

  // ─── Quan hệ ──────────────────────────────────────────────────────────
  @IsOptional()
  @IsInt()
  @IsPositive()
  categoryId?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  shopLocationId?: number;

  // ─── Biến thể ─────────────────────────────────────────────────────────
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductVariantDto)
  variants?: CreateProductVariantDto[];
}
