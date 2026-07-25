import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';
import { ApiExtraModels } from '@nestjs/swagger';

import { InventoryStock } from './entities/inventory-stock.entity';
import { InventoryService } from './inventory.service';

@Controller('api/inventory')
@ApiExtraModels(InventoryStock)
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
}
