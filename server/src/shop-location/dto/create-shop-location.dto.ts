import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  ShopStatus,
  ShopType,
} from 'shop-location/entities/shop-location.entity';

export enum ShopSortBy {
  NAME = 'name',
  OPEN_TIME = 'openTime',
  CREATED_AT = 'createdAt',
}

export class CreateShopLocationDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  code!: string;

  @IsEnum(ShopType)
  @IsNotEmpty()
  type!: ShopType;

  @IsEnum(ShopStatus)
  @IsNotEmpty()
  status!: ShopStatus;

  @IsString()
  @IsNotEmpty()
  streetAddress!: string;

  @IsString()
  @IsNotEmpty()
  ward!: string;

  @IsString()
  @IsNotEmpty()
  district!: string;

  @IsString()
  @IsNotEmpty()
  city!: string;

  @IsString()
  @IsOptional()
  cityCode?: string;

  @IsNumber()
  @IsOptional()
  latitude?: number;

  @IsNumber()
  @IsOptional()
  longitude?: number;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  email?: string;

  @IsNumber()
  @IsOptional()
  maxDeliveryRadius?: number;

  @IsBoolean()
  @IsOptional()
  supportsDelivery?: boolean;

  @IsBoolean()
  @IsOptional()
  supportsPickup?: boolean;
}

export class ShopQueryDto {
  @IsOptional()
  @IsInt()
  shopId?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    enum: ShopType,
    enumName: 'ShopType', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @IsOptional()
  @IsEnum(ShopType)
  type?: ShopType;

  @ApiPropertyOptional({
    enum: ShopStatus,
    enumName: 'ShopStatus', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @IsOptional()
  @IsEnum(ShopStatus)
  status?: ShopStatus;

  @IsString()
  @IsOptional()
  streetAddress?: string;

  @IsString()
  @IsOptional()
  ward?: string;

  @IsString()
  @IsOptional()
  district?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({
    enum: ShopSortBy,
    enumName: 'ShopSortBy', // 👈 Đặt tên này để Swagger nhóm thành 1 Schema Enum riêng
  })
  @IsOptional()
  @IsEnum(ShopSortBy)
  sortBy?: ShopSortBy;

  @IsOptional()
  sortOrder?: 'ASC' | 'DESC';
}
