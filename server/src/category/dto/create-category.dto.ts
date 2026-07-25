import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsHexColor,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';

export class CategoryMetadataDto {
  @ApiPropertyOptional({ description: 'Icon biểu tượng của category' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ description: 'Màu sắc của category theo mã hex' })
  @IsOptional()
  @IsHexColor({ message: 'Màu sắc phải là mã Hex (vd: #ffffff)' })
  color?: string;

  @ApiPropertyOptional({ description: 'Đường dẫn banner của category' })
  @IsOptional()
  @IsUrl({}, { message: 'Đường dẫn ảnh banner không hợp lệ' })
  bannerUrl?: string;

  @ApiPropertyOptional({ description: 'Có hiển thị ở section nổi bật không' })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ description: 'SEO title' })
  @IsOptional()
  @IsString()
  seoTitle?: string;

  @ApiPropertyOptional({ description: 'SEO description' })
  @IsOptional()
  @IsString()
  seoDescription?: string;
}

export class CreateCategoryDto {
  @ApiProperty({ description: 'Tên danh mục' })
  @IsString()
  @IsNotEmpty({ message: 'Tên danh mục không được để trống' })
  name!: string;

  @ApiPropertyOptional({ description: 'ID của danh mục cha' })
  @IsOptional()
  @IsInt()
  parentId?: number;

  @ApiPropertyOptional({ description: 'Mô tả danh mục' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Metadata mở rộng cho category' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CategoryMetadataDto)
  metadata?: CategoryMetadataDto;
}

export class FlexibleMetadataDto {
  @IsOptional()
  @IsString()
  requiredSchemaVersion?: string;

  // Cho phép mọi dữ liệu khác nhưng vẫn giữ cấu trúc object
  @IsOptional()
  metadata!: Record<string, string | number | boolean | undefined>;
}
