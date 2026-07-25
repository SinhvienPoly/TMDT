import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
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
  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsHexColor({ message: 'Màu sắc phải là mã Hex (vd: #ffffff)' })
  color?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Đường dẫn ảnh banner không hợp lệ' })
  bannerUrl?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsString()
  seoTitle?: string;

  @IsOptional()
  @IsString()
  seoDescription?: string;
}

export class CreateCategoryDto {
  @ApiProperty({ description: 'Tên danh mục' })
  @IsString()
  @IsNotEmpty({ message: 'Tên danh mục không được để trống' })
  name!: string;

  @IsOptional()
  @IsInt()
  parentId?: number;

  @IsOptional()
  @IsString()
  description?: string;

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
