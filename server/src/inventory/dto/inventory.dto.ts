import {
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

import { TransactionType } from './inventory-transaction.entity';

// ─── Giao dịch kho đơn lẻ ────────────────────────────────────────────────────
export class CreateTransactionDto {
  @IsInt()
  @IsPositive()
  productId!: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  variantId?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  shopLocationId?: number;

  @IsEnum(TransactionType)
  type!: TransactionType;

  /**
   * Số lượng - LUÔN nhập số dương
   * Service sẽ tự đổi dấu âm cho giao dịch xuất hàng
   */
  @IsInt()
  @IsPositive()
  quantity!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  unitPrice?: number;

  @IsOptional()
  @IsString()
  referenceType?: string;

  @IsOptional()
  @IsString()
  referenceId?: string;

  @IsOptional()
  @IsString()
  referenceCode?: string;

  @IsOptional()
  @IsString()
  partnerName?: string;

  @IsOptional()
  @IsInt()
  destinationShopId?: number;

  @IsOptional()
  @IsString()
  note?: string;
}

// ─── Query / Filter ────────────────────────────────────────────────────────────
export class InventoryQueryDto {
  @IsOptional()
  @IsInt()
  productId?: number;

  @IsOptional()
  @IsInt()
  shopLocationId?: number;

  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @IsOptional()
  @IsString()
  fromDate?: string;

  @IsOptional()
  @IsString()
  toDate?: string;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;
}
