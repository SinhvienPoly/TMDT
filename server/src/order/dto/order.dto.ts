import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsPositive,
  IsEnum,
  IsArray,
  IsBoolean,
  IsEmail,
  ValidateNested,
  Min,
  MaxLength,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OrderChannel, OrderStatus } from '../entities/order.entity';
import { PaymentMethod } from '../entities/order-payment.entity';
import { ReturnReason, RefundMethod } from '../entities/order-return.entity';
import { ReturnItemCondition } from '../entities/order-return-item.entity';

// ─── Order Item ────────────────────────────────────────────────────────────────

export class CreateOrderItemDto {
  @IsInt()
  @IsPositive()
  productId!: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  variantId?: number;

  @IsInt()
  @IsPositive()
  quantity!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discountAmount?: number;

  @IsOptional()
  @IsString()
  note?: string;
}

// ─── Shipping Address ──────────────────────────────────────────────────────────

export class ShippingAddressDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  recipientName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  recipientPhone!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  fullAddress!: string;

  @IsOptional()
  @IsString()
  ward?: string;

  @IsOptional()
  @IsString()
  district?: string;

  @IsString()
  @IsNotEmpty()
  city!: string;

  @IsOptional()
  latitude?: number;

  @IsOptional()
  longitude?: number;
}

// ─── Create Order ─────────────────────────────────────────────────────────────

export class CreateOrderDto {
  // Khách hàng
  @IsOptional()
  @IsInt()
  customerId?: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  customerName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  customerPhone!: string;

  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  // Kênh & kho
  @IsOptional()
  @IsEnum(OrderChannel)
  channel?: OrderChannel;

  @IsOptional()
  @IsInt()
  @IsPositive()
  shopLocationId?: number;

  // Sản phẩm
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];

  // Địa chỉ giao hàng
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  shippingAddress!: ShippingAddressDto;

  // Thanh toán
  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  // Ưu đãi
  @IsOptional()
  @IsString()
  @MaxLength(50)
  couponCode?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  discountAmount?: number;

  // Ghi chú
  @IsOptional()
  @IsString()
  customerNote?: string;

  @IsOptional()
  @IsString()
  internalNote?: string;

  @IsOptional()
  @IsInt()
  assignedTo?: number;
}

// ─── Update Order ─────────────────────────────────────────────────────────────

export class UpdateOrderDto {
  @IsOptional()
  @IsString()
  customerNote?: string;

  @IsOptional()
  @IsString()
  internalNote?: string;

  @IsOptional()
  @IsInt()
  assignedTo?: number;

  @IsOptional()
  @IsInt()
  shopLocationId?: number;
}

// ─── Change Status ────────────────────────────────────────────────────────────

export class ChangeOrderStatusDto {
  @IsEnum(OrderStatus)
  status!: OrderStatus;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsInt()
  createdBy?: number;

  @IsOptional()
  @IsString()
  createdByName?: string;
}

// ─── Cancel Order ─────────────────────────────────────────────────────────────

export class CancelOrderDto {
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @IsOptional()
  @IsInt()
  createdBy?: number;
}

// ─── Add Payment ──────────────────────────────────────────────────────────────

export class AddPaymentDto {
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @IsInt()
  @IsPositive()
  amount!: number;

  @IsOptional()
  @IsString()
  transactionRef?: string;

  @IsOptional()
  @IsString()
  bankTransactionId?: string;

  @IsOptional()
  @IsString()
  bankCode?: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsInt()
  createdBy?: number;
}

// ─── Update Shipping ──────────────────────────────────────────────────────────

export class UpdateShippingDto {
  @IsOptional()
  @IsString()
  trackingCode?: string;

  @IsOptional()
  @IsString()
  trackingUrl?: string;

  @IsOptional()
  @IsDateString()
  estimatedDeliveryAt?: string;

  @IsOptional()
  @IsString()
  note?: string;
}

// ─── Create Return ────────────────────────────────────────────────────────────

export class CreateReturnItemDto {
  @IsInt()
  @IsPositive()
  orderItemId!: number;

  @IsInt()
  @IsPositive()
  quantityReturned!: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateReturnDto {
  @IsInt()
  @IsPositive()
  orderId!: number;

  @IsEnum(ReturnReason)
  reason!: ReturnReason;

  @IsOptional()
  @IsString()
  reasonDetail?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  evidenceUrls?: string[];

  @IsEnum(RefundMethod)
  refundMethod!: RefundMethod;

  @IsOptional()
  @IsString()
  refundBankAccount?: string;

  @IsOptional()
  @IsString()
  refundBankName?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateReturnItemDto)
  items!: CreateReturnItemDto[];
}

// ─── Review Return ────────────────────────────────────────────────────────────

export class ReviewReturnDto {
  @IsBoolean()
  approved!: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  approvedRefundAmount?: number;

  @IsOptional()
  @IsString()
  staffNote?: string;

  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @IsOptional()
  @IsInt()
  reviewedBy?: number;
}

// ─── Receive Return ───────────────────────────────────────────────────────────

export class ReceiveReturnItemDto {
  @IsInt()
  @IsPositive()
  returnItemId!: number;

  @IsInt()
  @Min(0)
  quantityReceived!: number;

  @IsOptional()
  @IsEnum(ReturnItemCondition)
  condition?: ReturnItemCondition;

  @IsOptional()
  @IsString()
  inspectionNote?: string;
}

export class ReceiveReturnDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceiveReturnItemDto)
  items!: ReceiveReturnItemDto[];

  @IsOptional()
  @IsString()
  note?: string;
}

// ─── Query / Filter ───────────────────────────────────────────────────────────

export class OrderQueryDto {
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @IsOptional()
  @IsInt()
  customerId?: number;

  @IsOptional()
  @IsInt()
  shopLocationId?: number;

  @IsOptional()
  @IsEnum(OrderChannel)
  channel?: OrderChannel;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  fromDate?: string;

  @IsOptional()
  @IsString()
  toDate?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  minAmount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxAmount?: number;

  @IsOptional()
  @IsString()
  sortBy?: 'createdAt' | 'totalAmount' | 'status';

  @IsOptional()
  sortOrder?: 'ASC' | 'DESC';

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;
}
