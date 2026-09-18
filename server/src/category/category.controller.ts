import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Patch,
  UploadedFile,
  UseInterceptors,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { type CategoryFilter, CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Public } from 'common/decorators/public.decorator';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Roles } from 'common/decorators/roles.decorator';
import { Role } from 'common/enums/role.enum';

interface UploadedCategoryFile {
  buffer: Buffer;
  originalname?: string;
}

@Controller('api/category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Post()
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    const data = await this.categoryService.create(createCategoryDto);
    return {
      success: true,
      message: 'Tạo thành công',
      data,
    };
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  async importFromFile(@UploadedFile() file: UploadedCategoryFile) {
    return await this.categoryService.importFromFile(file);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Get()
  async findAll(@Query() query: CategoryFilter) {
    const result = await this.categoryService.findAllTree(query);
    return {
      success: true,
      ...result,
    };
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.categoryService.findOneWithChildren(id);
    return {
      success: true,
      data,
    };
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    const data = await this.categoryService.updateMetadata(
      id,
      updateCategoryDto,
    );
    return {
      success: true,
      data,
      message: 'Cập nhật thành công',
    };
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @Patch(':id/metadata')
  async updateMetadata(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    const data = await this.categoryService.updateMetadata(
      id,
      updateCategoryDto,
    );
    return {
      success: true,
      data,
      message: `Cập nhật metadata theo id:${id} thành công`,
    };
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.categoryService.remove(id);
  }
}
