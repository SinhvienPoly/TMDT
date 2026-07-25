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
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Public } from 'common/decorators/public.decorator';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Roles } from 'common/decorators/roles.decorator';
import { Role } from 'common/enums/role.enum';

interface UploadedCategoryFile {
  buffer: Buffer;
  originalname?: string;
}

@ApiTags('Category')
@ApiBearerAuth()
@Controller('api/category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @ApiOperation({ summary: 'Tạo category mới' })
  @ApiBody({ type: CreateCategoryDto })
  @Post()
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @ApiOperation({ summary: 'Import category từ file CSV hoặc Excel' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  importFromFile(@UploadedFile() file: UploadedCategoryFile) {
    return this.categoryService.importFromFile(file);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({ summary: 'Lấy toàn bộ cây category' })
  @Get()
  findAll() {
    return this.categoryService.findAllTree();
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({ summary: 'Lấy category theo id kèm danh mục con' })
  @ApiParam({ name: 'id', type: Number })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findOneWithChildren(id);
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @ApiOperation({ summary: 'Cập nhật category' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateCategoryDto })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.updateMetadata(Number(id), updateCategoryDto);
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER, Role.EDITOR)
  @ApiOperation({ summary: 'Cập nhật metadata của category' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateCategoryDto })
  @Patch(':id/metadata')
  updateMetadata(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.updateMetadata(id, updateCategoryDto);
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Xóa category' })
  @ApiParam({ name: 'id', type: Number })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.remove(Number(id));
  }
}
