import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsBoolean,
  IsObject,
  IsArray,
  ValidateNested,
  Min,
  MaxLength,
  Matches,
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

export class CreateProductVariantDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  sku?: string;

  @IsInt()
  @IsNotEmpty()
  productId!: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  color?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  @Matches(/^#[0-9A-Fa-f]{6}$/, {
    message: 'colorHex phải là mã HEX hợp lệ (VD: #FFFFFF)',
  })
  colorHex?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  size?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  material?: string;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, string>;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  displayName?: string;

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
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  size?: string;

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
