import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';
import { InventoryService } from './inventory.service';
import {
  CreateTransactionDto,
  CreatePurchaseOrderDto,
  ReceivePurchaseOrderDto,
  CreateStockTransferDto,
  CreateStocktakeDto,
  InventoryQueryDto,
} from './dto/inventory.dto';

@Controller('api/inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  // ─── Tồn kho ─────────────────────────────────────────────────────────────

  /** GET /api/inventory/stock?productId=1&shopLocationId=1 */
  @Get('stock')
  async getStock(
    @Query('productId', ParseIntPipe) productId: number,
    @Query('shopLocationId') shopLocationId?: number,
  ) {
    const data = await this.inventoryService.getStock(
      productId,
      shopLocationId,
    );
    return { success: true, data };
  }

  /** GET /api/inventory/stock/low?shopLocationId=1 */
  @Get('stock/low')
  async getLowStock(@Query('shopLocationId') shopLocationId?: number) {
    const data = await this.inventoryService.getLowStockReport(shopLocationId);
    return { success: true, total: data.length, data };
  }

  // ─── Giao dịch kho ───────────────────────────────────────────────────────

  /**
   * POST /api/inventory/transactions
   * Tạo giao dịch xuất/nhập thủ công
   *
   * Body mẫu:
   * {
   *   "productId": 1,
   *   "shopLocationId": 1,
   *   "type": "purchase_in",   // hoặc sale_out, adjustment_in, damage_out, ...
   *   "quantity": 50,
   *   "unitPrice": 180000,
   *   "note": "Nhập hàng tháng 4"
   * }
   */
  @Post('transactions')
  async createTransaction(@Body() dto: CreateTransactionDto) {
    const data = await this.inventoryService.createTransaction(dto);
    return { success: true, message: 'Giao dịch kho đã được ghi nhận', data };
  }

  /** GET /api/inventory/transactions?productId=1&page=1&limit=20 */
  @Get('transactions')
  async getTransactions(@Query() query: InventoryQueryDto) {
    const result = await this.inventoryService.getTransactionHistory(query);
    return { success: true, ...result };
  }

  /**
   * PATCH /api/inventory/transactions/:id/reverse
   * Đảo ngược / huỷ một giao dịch
   */
  @Patch('transactions/:id/reverse')
  async reverseTransaction(
    @Param('id', ParseIntPipe) id: number,
    @Body('note') note: string,
  ) {
    const data = await this.inventoryService.reverseTransaction(id, note);
    return { success: true, message: 'Đã đảo ngược giao dịch', data };
  }

  // ─── Phiếu nhập hàng ─────────────────────────────────────────────────────

  /**
   * POST /api/inventory/purchase-orders
   *
   * Body mẫu:
   * {
   *   "supplierName": "Công ty Dệt May Việt Tiến",
   *   "supplierPhone": "028-3822-1234",
   *   "shopLocationId": 1,
   *   "shippingCost": 500000,
   *   "expectedAt": "2025-05-01T00:00:00Z",
   *   "items": [
   *     { "productId": 1, "variantId": 2, "quantityOrdered": 100, "unitPrice": 180000 },
   *     { "productId": 2, "quantityOrdered": 50, "unitPrice": 90000 }
   *   ]
   * }
   */
  @Post('purchase-orders')
  async createPurchaseOrder(@Body() dto: CreatePurchaseOrderDto) {
    const data = await this.inventoryService.createPurchaseOrder(dto);
    return { success: true, message: `Đã tạo phiếu nhập ${data!.code}`, data };
  }

  /**
   * POST /api/inventory/purchase-orders/:id/receive
   * Nhận hàng vào kho theo từng dòng
   *
   * Body mẫu:
   * {
   *   "items": [
   *     { "itemId": 1, "quantityReceived": 80 },
   *     { "itemId": 2, "quantityReceived": 50 }
   *   ],
   *   "note": "Xe hàng về lúc 9h sáng"
   * }
   */
  @Post('purchase-orders/:id/receive')
  async receivePurchaseOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReceivePurchaseOrderDto,
  ) {
    const data = await this.inventoryService.receivePurchaseOrder(id, dto);
    return { success: true, message: 'Đã cập nhật nhận hàng vào kho', data };
  }

  // ─── Chuyển kho ──────────────────────────────────────────────────────────

  /**
   * POST /api/inventory/transfers
   *
   * Body mẫu:
   * {
   *   "fromShopId": 1,
   *   "toShopId": 2,
   *   "reason": "Cân bằng tồn kho cuối tháng",
   *   "items": [
   *     { "productId": 1, "variantId": 2, "quantityRequested": 20 }
   *   ]
   * }
   */
  @Post('transfers')
  async createTransfer(@Body() dto: CreateStockTransferDto) {
    const data = await this.inventoryService.createStockTransfer(dto);
    return {
      success: true,
      message: `Đã tạo phiếu chuyển kho ${data!.code}`,
      data,
    };
  }

  /** POST /api/inventory/transfers/:id/ship — Xuất hàng khỏi kho nguồn */
  @Post('transfers/:id/ship')
  @HttpCode(HttpStatus.OK)
  async shipTransfer(
    @Param('id', ParseIntPipe) id: number,
    @Body('note') note?: string,
  ) {
    const data = await this.inventoryService.shipTransfer(id, note);
    return { success: true, message: 'Đã xuất hàng khỏi kho nguồn', data };
  }

  /** POST /api/inventory/transfers/:id/receive — Kho đích xác nhận nhận hàng */
  @Post('transfers/:id/receive')
  @HttpCode(HttpStatus.OK)
  async receiveTransfer(
    @Param('id', ParseIntPipe) id: number,
    @Body('note') note?: string,
  ) {
    const data = await this.inventoryService.receiveTransfer(id, note);
    return { success: true, message: 'Kho đích đã nhận hàng', data };
  }

  // ─── Kiểm kê ─────────────────────────────────────────────────────────────

  /**
   * POST /api/inventory/stocktakes
   *
   * Body mẫu:
   * {
   *   "shopLocationId": 1,
   *   "note": "Kiểm kê cuối tháng 4/2025",
   *   "items": [
   *     { "productId": 1, "variantId": 2, "quantityActual": 48, "note": "Thiếu 2 cái" },
   *     { "productId": 3, "quantityActual": 55 }
   *   ]
   * }
   */
  @Post('stocktakes')
  async createStocktake(@Body() dto: CreateStocktakeDto) {
    const data = await this.inventoryService.createStocktake(dto);
    return {
      success: true,
      message: `Đã tạo phiếu kiểm kê ${data!.code}`,
      summary: {
        totalItems: data?.totalItems,
        discrepancyItems: data?.discrepancyItems,
        totalDiscrepancyValue: this.inventoryService.formatVND(
          data?.totalDiscrepancyValue as number,
        ),
      },
      data,
    };
  }

  /**
   * POST /api/inventory/stocktakes/:id/complete
   * Hoàn thành kiểm kê → tự động điều chỉnh tồn kho
   */
  @Post('stocktakes/:id/complete')
  @HttpCode(HttpStatus.OK)
  async completeStocktake(
    @Param('id', ParseIntPipe) id: number,
    @Body('note') note?: string,
  ) {
    const data = await this.inventoryService.completeStocktake(id, note);
    return {
      success: true,
      message: 'Kiểm kê hoàn thành, tồn kho đã được điều chỉnh',
      data,
    };
  }
}
