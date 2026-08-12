import {
  IsString,
  IsOptional,
  IsInt,
  IsBoolean,
  IsObject,
  IsArray,
  ValidateNested,
  Min,
  MaxLength,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum VariantSortBy {
  SORT_ORDER = 'sortOrder',
  PRICE = 'price',
  STOCK = 'stockQuantity',
  CREATED_AT = 'createdAt',
}

export interface VariantAttributes {
  option: string;
  value: string | number | boolean;
}

export class CreateProductVariantDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  sku?: string;

  @IsOptional()
  @IsInt()
  productId?: number;

  @IsOptional()
  @IsObject()
  combo?: VariantAttributes[];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  barcode?: string;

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

  @IsOptional()
  @IsInt()
  @Min(0)
  stockQuantity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  lowStockThreshold?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  weightGram?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UpdateProductVariantDto extends PartialType(
  CreateProductVariantDto,
) {}

export class BulkCreateVariantDto {
  @IsInt()
  productId!: number;

  @IsString()
  sku!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductVariantDto)
  variants!: CreateProductVariantDto[];
}

export class UpdateVariantStockDto {
  @IsInt()
  quantity!: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class UpdateVariantPriceDto {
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
}

export class ReorderVariantsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantOrderItem)
  items!: VariantOrderItem[];
}

export class VariantOrderItem {
  @IsInt()
  id!: number;

  @IsInt()
  sortOrder!: number;
}

export class VariantQueryDto {
  @IsOptional()
  @IsInt()
  productId?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsBoolean()
  inStock?: boolean;

  @ApiPropertyOptional({
    enum: VariantSortBy,
    enumName: 'VariantSortBy', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @IsOptional()
  @IsEnum(VariantSortBy)
  sortBy?: VariantSortBy;

  @IsOptional()
  sortOrder?: 'ASC' | 'DESC';
}
