import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  Put,
} from '@nestjs/common';
import { ShopLocationService } from './shop-location.service';
import {
  CreateShopLocationDto,
  ShopQueryDto,
} from './dto/create-shop-location.dto';
import { ShopStatus, ShopType } from './entities/shop-location.entity';
import { Roles } from 'common/decorators/roles.decorator';
import { Role } from 'common/enums/role.enum';

@Controller('api/shop-location')
export class ShopLocationController {
  constructor(private readonly shopLocationService: ShopLocationService) {}

  // ─── Tạo mới ─────────────────────────────────────────────────────────────

  @Roles(Role.ADMIN, Role.MANAGER)
  @Post()
  async create(@Body() createShopLocationDto: CreateShopLocationDto) {
    const data = await this.shopLocationService.createShop(
      createShopLocationDto,
    );

    return { success: true, message: `Đã tạo cửa hàng`, data };
  }

  // ─── Cập nhật ─────────────────────────────────────────────────────────────

  @Roles(Role.ADMIN, Role.MANAGER)
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateShopLocationDto: CreateShopLocationDto,
  ) {
    const data = await this.shopLocationService.updateShop(
      id,
      updateShopLocationDto,
    );
    return { success: true, message: `Đã cập nhật cửa hàng/kho`, data };
  }

  @Roles(Role.ADMIN, Role.MANAGER)
  @Patch(':id/status')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: ShopStatus,
  ) {
    const data = await this.shopLocationService.updateShopStatus(id, status);
    return { success: true, message: `Đã cập nhật trạng thái`, data };
  }

  @Roles(Role.ADMIN, Role.MANAGER)
  @Patch(':id/type')
  async updateType(
    @Param('id', ParseIntPipe) id: number,
    @Body('type') type: ShopType,
  ) {
    const data = await this.shopLocationService.updateShopType(id, type);
    return { success: true, message: `Đã cập nhật loại`, data };
  }

  // ─── Tìm kiếm ─────────────────────────────────────────────────────────────

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR, Role.USER)
  @Get()
  async findShops(@Query() query: ShopQueryDto) {
    const data = await this.shopLocationService.findShops(query);
    return { success: true, data };
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR, Role.USER)
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.shopLocationService.findOne(id);
    return { success: true, data };
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR, Role.USER)
  @Get('code/:code')
  async findByCode(@Param('code') code: string) {
    const data = await this.shopLocationService.findByCode(code);
    return { success: true, data };
  }

  // ─── Xoá ─────────────────────────────────────────────────────────────

  @Roles(Role.ADMIN)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.shopLocationService.remove(id);
    return { success: true, message: `Đã xoá cửa hàng/kho: ${id}` };
  }
}
