import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProductsService, type ProductFilter } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { Public } from 'common/decorators/public.decorator';

@Controller('api/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  async create(@Body() dto: CreateProductDto) {
    const data = await this.productsService.create(dto);
    return { success: true, message: 'Tạo sản phẩm thành công', data };
  }

  @Get()
  @Public()
  async findAll(@Query() query: ProductFilter) {
    const result = await this.productsService.findAll(query);
    return { success: true, ...result };
  }

  @Get('featured')
  async getFeatured(@Query('limit') limit?: number) {
    const data = await this.productsService.getFeatured(limit);
    return { success: true, data };
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    const data = await this.productsService.findBySlug(slug);
    return { success: true, data };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.productsService.findOne(id);
    return { success: true, data };
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateProductDto>,
  ) {
    const data = await this.productsService.update(id, dto);
    return { success: true, message: 'Cập nhật thành công', data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.productsService.remove(id);
    return { success: true, message: 'Đã xoá sản phẩm' };
  }
}
