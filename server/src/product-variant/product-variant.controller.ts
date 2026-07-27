import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Param,
  Body,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProductVariantService } from './product-variant.service';
import {
  CreateProductVariantDto,
  UpdateProductVariantDto,
  BulkCreateVariantDto,
  UpdateVariantStockDto,
  UpdateVariantPriceDto,
  ReorderVariantsDto,
  VariantQueryDto,
} from './dto/create-product-variant.dto';
import { Roles } from 'common/decorators/roles.decorator';
import { Role } from 'common/enums/role.enum';

@Controller('api/product-variants')
export class ProductVariantController {
  constructor(private readonly service: ProductVariantService) {}

  // ─── Tạo mới ─────────────────────────────────────────────────────────────

  /**
   * POST /api/product-variants
   * Tạo 1 biến thể
   *
   * {
   *   "productId": 1,
   *   "sku": "UNQ-TS-001-WHT-M",
   *   "color": "Trắng",
   *   "colorHex": "#FFFFFF",
   *   "size": "M",
   *   "price": 350000,
   *   "salePrice": 299000,
   *   "stockQuantity": 50,
   *   "isDefault": true
   * }
   */
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Post()
  async create(@Body() dto: CreateProductVariantDto) {
    const data = await this.service.create(dto);
    return { success: true, message: 'Đã tạo biến thể sản phẩm', data };
  }

  /**
   * POST /api/product-variants/bulk
   * Tạo nhiều biến thể cùng lúc
   *
   * {
   *   "productId": 1,
   *   "variants": [
   *     { "sku": "SP-WHT-S", "color": "Trắng", "size": "S", "stockQuantity": 20 },
   *     { "sku": "SP-WHT-M", "color": "Trắng", "size": "M", "stockQuantity": 50 },
   *     { "sku": "SP-BLK-M", "color": "Đen",   "size": "M", "stockQuantity": 30 }
   *   ]
   * }
   */
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Post('bulk')
  async bulkCreate(@Body() dto: BulkCreateVariantDto) {
    const data = await this.service.bulkCreate(dto);

    return { success: true, message: `Đã tạo ${data.length} biến thể`, data };
  }

  // ─── Tìm kiếm ────────────────────────────────────────────────────────────

  /**
   * GET /api/product-variants
   * Tìm kiếm / lọc biến thể
   *
   * Query params:
   *   productId, color, size, isActive, isDefault, inStock
   *   sortBy: sortOrder | price | stockQuantity | createdAt
   *   sortOrder: ASC | DESC
   */
  @Get()
  async findAll(@Query() query: VariantQueryDto) {
    const data = await this.service.findAll(query);
    return { success: true, total: data.length, data };
  }

  /**
   * GET /api/product-variants/product/:productId
   * Lấy tất cả biến thể của 1 sản phẩm (sorted theo sortOrder)
   */

  @Get('product/:productId')
  async findByProduct(@Param('productId', ParseIntPipe) productId: number) {
    const data = await this.service.findByProduct(productId);
    return { success: true, total: data.length, data };
  }

  /**
   * GET /api/product-variants/product/:productId/stats
   * Thống kê biến thể của 1 sản phẩm
   */
  @Get('product/:productId/stats')
  async getStats(@Param('productId', ParseIntPipe) productId: number) {
    const data = await this.service.getStats(productId);
    return { success: true, data };
  }

  /**
   * GET /api/product-variants/sku/:sku
   * Tìm theo SKU (dùng khi quét mã vạch POS)
   */
  @Get('sku/:sku')
  async findBySku(@Param('sku') sku: string) {
    const data = await this.service.findBySku(sku);
    return { success: true, data };
  }

  /**
   * GET /api/product-variants/barcode/:barcode
   * Tìm theo barcode
   */
  @Get('barcode/:barcode')
  async findByBarcode(@Param('barcode') barcode: string) {
    const data = await this.service.findByBarcode(barcode);
    return { success: true, data };
  }

  /**
   * GET /api/product-variants/:id
   */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.service.findOne(id);
    return { success: true, data };
  }

  // ─── Cập nhật ─────────────────────────────────────────────────────────────

  /**
   * PUT /api/product-variants/:id
   * Cập nhật toàn bộ thông tin biến thể
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductVariantDto,
  ) {
    const data = await this.service.update(id, dto);
    return { success: true, message: 'Đã cập nhật biến thể', data };
  }

  /**
   * PATCH /api/product-variants/:id/price
   * Chỉ cập nhật giá
   *
   * { "price": 399000, "salePrice": 349000, "priceAdjustment": 0 }
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Patch(':id/price')
  async updatePrice(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVariantPriceDto,
  ) {
    const data = await this.service.updatePrice(id, dto);
    return { success: true, message: 'Đã cập nhật giá biến thể', data };
  }

  /**
   * PATCH /api/product-variants/:id/stock
   * Cập nhật tồn kho
   *
   * { "quantity": 20, "note": "Nhập thêm hàng" }   // dương = nhập, âm = xuất
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Patch(':id/stock')
  async updateStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVariantStockDto,
  ) {
    const data = await this.service.updateStock(id, dto);
    return {
      success: true,
      message:
        dto.quantity > 0
          ? `Đã nhập thêm ${dto.quantity} sản phẩm`
          : `Đã xuất ${Math.abs(dto.quantity)} sản phẩm`,
      data,
    };
  }

  /**
   * PATCH /api/product-variants/:id/set-default
   * Đặt làm biến thể mặc định hiển thị
   *
   * { "productId": 1 }
   */
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Patch(':id/set-default')
  async setDefault(
    @Param('id', ParseIntPipe) id: number,
    @Body('productId', ParseIntPipe) productId: number,
  ) {
    const data = await this.service.setDefault(productId, id);
    return { success: true, message: 'Đã đặt biến thể mặc định', data };
  }

  /**
   * PATCH /api/product-variants/:id/activate
   * Kích hoạt biến thể
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Patch(':id/activate')
  async activate(@Param('id', ParseIntPipe) id: number) {
    const data = await this.service.activate(id);
    return { success: true, message: 'Đã kích hoạt biến thể', data };
  }

  /**
   * PATCH /api/product-variants/:id/deactivate
   * Vô hiệu hoá biến thể (ẩn khỏi cửa hàng nhưng không xoá)
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Patch(':id/deactivate')
  async deactivate(@Param('id', ParseIntPipe) id: number) {
    const data = await this.service.deactivate(id);
    return { success: true, message: 'Đã vô hiệu hoá biến thể', data };
  }

  /**
   * PATCH /api/product-variants/reorder
   * Sắp xếp lại thứ tự hiển thị
   *
   * {
   *   "items": [
   *     { "id": 3, "sortOrder": 0 },
   *     { "id": 1, "sortOrder": 1 },
   *     { "id": 2, "sortOrder": 2 }
   *   ]
   * }
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Patch('reorder')
  async reorder(@Body() dto: ReorderVariantsDto) {
    const data = await this.service.reorder(dto);
    return {
      success: true,
      message: `Đã cập nhật thứ tự ${data.updated} biến thể`,
      data,
    };
  }

  /**
   * POST /api/product-variants/:id/clone
   * Nhân bản biến thể (tồn kho = 0, cần đổi SKU)
   *
   * { "newSku": "UNQ-TS-001-WHT-L" }
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Post(':id/clone')
  @HttpCode(HttpStatus.CREATED)
  async clone(
    @Param('id', ParseIntPipe) id: number,
    @Body('newSku') newSku: string,
  ) {
    const data = await this.service.clone(id, newSku);
    return { success: true, message: 'Đã nhân bản biến thể', data };
  }

  // ─── Xoá ─────────────────────────────────────────────────────────────────

  /**
   * DELETE /api/product-variants/:id
   * Xoá 1 biến thể (không xoá được biến thể mặc định)
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.service.remove(id);
    return { success: true, message: 'Đã xoá biến thể' };
  }

  /**
   * DELETE /api/product-variants/bulk
   * Xoá nhiều biến thể
   *
   * { "ids": [2, 3, 4] }
   */

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Delete('bulk')
  @HttpCode(HttpStatus.OK)
  async bulkRemove(@Body('ids') ids: number[]) {
    const data = await this.service.bulkRemove(ids);
    return { success: true, message: `Đã xoá ${data.deleted} biến thể`, data };
  }
}
