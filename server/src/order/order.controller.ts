import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Param,
  Body,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { OrderService } from './order.service';
import {
  CreateOrderDto,
  UpdateOrderDto,
  ChangeOrderStatusDto,
  CancelOrderDto,
  AddPaymentDto,
  UpdateShippingDto,
  OrderQueryDto,
} from './dto/order.dto';
import { ApiExtraModels } from '@nestjs/swagger';
import { Order } from './entities/order.entity';
import { OrderPayment } from './entities/order-payment.entity';
import { OrderReturnItem } from './entities/order-return-item.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderReturn } from './entities/order-return.entity';
import { OrderShipping } from './entities/order-shipping.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';

@ApiExtraModels(
  Order,
  OrderPayment,
  OrderReturnItem,
  OrderItem,
  OrderReturn,
  OrderShipping,
  OrderStatusHistory,
)
@Controller('api/orders')
export class OrderController {
  constructor(private readonly service: OrderService) {}

  /**
   * POST /api/orders
   * Tạo đơn hàng mới
   *
   * {
   *   "customerName": "Nguyễn Văn A",
   *   "customerPhone": "0912345678",
   *   "channel": "website",
   *   "shopLocationId": 1,
   *   "paymentMethod": "cod",
   *   "items": [
   *     { "productId": 1, "variantId": 2, "quantity": 2 },
   *     { "productId": 3, "quantity": 1, "discountAmount": 10000 }
   *   ],
   *   "shippingAddress": {
   *     "recipientName": "Nguyễn Văn A",
   *     "recipientPhone": "0912345678",
   *     "fullAddress": "123 Phố Huế, Hai Bà Trưng, Hà Nội",
   *     "city": "Hà Nội"
   *   },
   *   "customerNote": "Giao giờ hành chính"
   * }
   */
  @Post()
  async create(@Body() dto: CreateOrderDto) {
    const data = await this.service.create(dto);
    return { success: true, message: `Đã tạo đơn hàng ${data?.code}`, data };
  }

  /**
   * GET /api/orders
   * Lấy danh sách đơn hàng
   *
   * Query: status, customerId, shopLocationId, channel, search,
   *        fromDate, toDate, minAmount, maxAmount,
   *        sortBy, sortOrder, page, limit
   */
  @Get()
  async findAll(@Query() query: OrderQueryDto) {
    const result = await this.service.findAll(query);
    return { success: true, ...result };
  }

  /** GET /api/orders/stats?shopLocationId=1 */
  @Get('stats')
  async getStats(@Query('shopLocationId') shopLocationId?: number) {
    const data = await this.service.getStats(shopLocationId);
    return { success: true, data };
  }

  /** GET /api/orders/code/:code */
  @Get('code/:code')
  async findByCode(@Param('code') code: string) {
    const data = await this.service.findByCode(code);
    return { success: true, data };
  }

  /** GET /api/orders/:id */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.service.findOne(id);
    return { success: true, data };
  }

  /** GET /api/orders/:id/status-history */
  @Get(':id/status-history')
  async getStatusHistory(@Param('id', ParseIntPipe) id: number) {
    const data = await this.service.getStatusHistory(id);
    return { success: true, total: data.length, data };
  }

  /** GET /api/orders/:id/payments */
  @Get(':id/payments')
  async getPayments(@Param('id', ParseIntPipe) id: number) {
    const data = await this.service.getPayments(id);
    return { success: true, total: data.length, data };
  }

  /**
   * PUT /api/orders/:id
   * Cập nhật ghi chú, nhân viên phụ trách
   */
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderDto,
  ) {
    const data = await this.service.update(id, dto);
    return { success: true, message: 'Đã cập nhật đơn hàng', data };
  }

  /**
   * PATCH /api/orders/:id/status
   * Thay đổi trạng thái đơn hàng thủ công
   *
   * { "status": "confirmed", "reason": "Đã kiểm tra và xác nhận", "createdBy": 5 }
   */
  @Patch(':id/status')
  async changeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeOrderStatusDto,
  ) {
    const data = await this.service.changeStatus(id, dto);
    return {
      success: true,
      message: `Đã chuyển trạng thái sang "${dto.status}"`,
      data,
    };
  }

  /**
   * PATCH /api/orders/:id/confirm
   * Xác nhận đơn hàng (shortcut)
   */
  @Patch(':id/confirm')
  @HttpCode(HttpStatus.OK)
  async confirm(
    @Param('id', ParseIntPipe) id: number,
    @Body('staffId') staffId?: number,
  ) {
    const data = await this.service.confirm(id, staffId);
    return { success: true, message: 'Đã xác nhận đơn hàng', data };
  }

  /**
   * PATCH /api/orders/:id/cancel
   * Huỷ đơn hàng
   *
   * { "reason": "Khách hàng yêu cầu huỷ", "createdBy": 1 }
   */
  @Patch(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancel(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelOrderDto,
  ) {
    const data = await this.service.cancel(id, dto);
    return { success: true, message: 'Đã huỷ đơn hàng', data };
  }

  /**
   * PATCH /api/orders/:id/ship
   * Giao cho đơn vị vận chuyển
   *
   * { "trackingCode": "GHN123456789", "staffId": 2 }
   */
  @Patch(':id/ship')
  @HttpCode(HttpStatus.OK)
  async markShipped(
    @Param('id', ParseIntPipe) id: number,
    @Body('trackingCode') trackingCode?: string,
    @Body('staffId') staffId?: number,
  ) {
    const data = await this.service.markShipped(id, trackingCode, staffId);
    return {
      success: true,
      message: 'Đã bàn giao cho đơn vị vận chuyển',
      data,
    };
  }

  /**
   * PATCH /api/orders/:id/deliver
   * Xác nhận giao thành công
   */
  @Patch(':id/deliver')
  @HttpCode(HttpStatus.OK)
  async markDelivered(
    @Param('id', ParseIntPipe) id: number,
    @Body('staffId') staffId?: number,
  ) {
    const data = await this.service.markDelivered(id, staffId);
    return { success: true, message: 'Đã xác nhận giao hàng thành công', data };
  }

  /**
   * PATCH /api/orders/:id/delivery-failed
   * Giao hàng thất bại
   *
   * { "reason": "Không liên lạc được khách" }
   */
  @Patch(':id/delivery-failed')
  @HttpCode(HttpStatus.OK)
  async markDeliveryFailed(
    @Param('id', ParseIntPipe) id: number,
    @Body('reason') reason: string,
  ) {
    const data = await this.service.markDeliveryFailed(id, reason);
    return { success: true, message: 'Đã ghi nhận giao hàng thất bại', data };
  }

  /**
   * POST /api/orders/:id/payments
   * Ghi nhận thanh toán
   *
   * {
   *   "method": "bank_transfer",
   *   "amount": 350000,
   *   "transactionRef": "FT25115123456",
   *   "bankCode": "VCB",
   *   "note": "CK qua MBBank"
   * }
   */
  @Post(':id/payments')
  async addPayment(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddPaymentDto,
  ) {
    const data = await this.service.addPayment(id, dto);
    return { success: true, message: 'Đã ghi nhận thanh toán', data };
  }

  /**
   * PUT /api/orders/:id/shipping
   * Cập nhật thông tin vận chuyển
   *
   * { "trackingCode": "VTP123", "trackingUrl": "https://...", "estimatedDeliveryAt": "2025-05-01T12:00:00Z" }
   */
  @Put(':id/shipping')
  async updateShipping(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateShippingDto,
  ) {
    const data = await this.service.updateShipping(id, dto);
    return { success: true, message: 'Đã cập nhật thông tin giao hàng', data };
  }
}
