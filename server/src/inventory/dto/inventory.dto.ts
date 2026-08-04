import {
  IsInt,
  IsEnum,
  IsOptional,
  IsString,
  IsPositive,
  IsNotEmpty,
  IsArray,
  ValidateNested,
  Min,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TransactionType } from '../entities/inventory-transaction.entity';

// ─── Giao dịch kho đơn lẻ ────────────────────────────────────────────────────
export class CreateTransactionDto {
  @IsInt()
  @IsPositive()
  productId!: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  variantId?: number;

  @IsInt()
  @IsPositive()
  shopLocationId!: number;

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

// ─── Nhập hàng (Purchase Order) ───────────────────────────────────────────────
export class CreatePurchaseOrderItemDto {
  @IsInt()
  @IsPositive()
  productId!: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  variantId?: number;

  @IsInt()
  @IsPositive()
  quantityOrdered!: number;

  @IsInt()
  @Min(0)
  unitPrice!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discountAmount?: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class CreatePurchaseOrderDto {
  @IsString()
  @IsNotEmpty()
  supplierName!: string;

  @IsOptional()
  @IsString()
  supplierPhone?: string;

  @IsOptional()
  @IsString()
  supplierAddress?: string;

  @IsInt()
  @IsPositive()
  shopLocationId!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  shippingCost?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  taxAmount?: number;

  @IsOptional()
  @IsDateString()
  expectedAt?: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseOrderItemDto)
  items!: CreatePurchaseOrderItemDto[];
}

export class ReceivePurchaseOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceiveItemDto)
  items!: ReceiveItemDto[];

  @IsOptional()
  @IsString()
  note?: string;
}

export class ReceiveItemDto {
  @IsInt()
  @IsPositive()
  itemId!: number;

  @IsInt()
  @Min(0)
  quantityReceived!: number;
}

// ─── Chuyển kho ────────────────────────────────────────────────────────────────
export class CreateStockTransferItemDto {
  @IsInt()
  @IsPositive()
  productId!: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  variantId?: number;

  @IsInt()
  @IsPositive()
  quantityRequested!: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateStockTransferDto {
  @IsInt()
  @IsPositive()
  fromShopId!: number;

  @IsInt()
  @IsPositive()
  toShopId!: number;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsDateString()
  expectedAt?: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateStockTransferItemDto)
  items!: CreateStockTransferItemDto[];
}

// ─── Kiểm kê ──────────────────────────────────────────────────────────────────
export class CreateStocktakeItemDto {
  @IsInt()
  @IsPositive()
  productId!: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  variantId?: number;

  @IsInt()
  @Min(0)
  quantityActual!: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateStocktakeDto {
  @IsInt()
  @IsPositive()
  shopLocationId!: number;

  @IsOptional()
  @IsString()
  note?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateStocktakeItemDto)
  items!: CreateStocktakeItemDto[];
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
