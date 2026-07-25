import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ShopLocationService } from './shop-location.service';
import { CreateShopLocationDto } from './dto/create-shop-location.dto';
import { UpdateShopLocationDto } from './dto/update-shop-location.dto';

@Controller('shop-location')
export class ShopLocationController {
  constructor(private readonly shopLocationService: ShopLocationService) {}

  @Post()
  create(@Body() createShopLocationDto: CreateShopLocationDto) {
    return this.shopLocationService.create(createShopLocationDto);
  }

  @Get()
  findAll() {
    return this.shopLocationService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shopLocationService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateShopLocationDto: UpdateShopLocationDto,
  ) {
    return this.shopLocationService.update(+id, updateShopLocationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.shopLocationService.remove(+id);
  }
}
