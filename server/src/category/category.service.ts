import { DataSource, TreeRepository } from 'typeorm';
import * as XLSX from 'xlsx';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { normalizeCategoryImportRow } from './import-category.utils';
import { CATEGORY_REPOSITORY, DATA_SOURCE } from 'common/const';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Category } from './entities/category.entity';
import { slugify } from 'common/utils/slugify';

interface UploadedCategoryFile {
  buffer: Buffer;
  originalname?: string;
}

export interface CategoryFilter {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt';
  sortOrder?: 'ASC' | 'DESC';
}

@Injectable()
export class CategoryService {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private categoryRepository: TreeRepository<Category>,

    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
  ) {
    // Khởi tạo TreeRepository chính thống
    this.categoryRepository = this.dataSource.getTreeRepository(Category);
  }

  async create(createCategoryDto: CreateCategoryDto) {
    const { name, parentId, metadata, ...rest } = createCategoryDto;

    const category = new Category();

    category.name = name;
    category.slug = slugify(name);
    const normalizedMetadata: Record<
      string,
      string | number | boolean | undefined
    > = {};
    if (metadata) {
      for (const [key, value] of Object.entries(metadata)) {
        if (value !== undefined) {
          normalizedMetadata[key] = value as
            | string
            | number
            | boolean
            | undefined;
        }
      }
    }
    category.metadata = normalizedMetadata;
    Object.assign(category, rest);

    // Xử lý quan hệ cha-con
    if (parentId) {
      const parent = await this.categoryRepository.findOne({
        where: { id: parentId },
      });
      if (!parent) throw new NotFoundException('Không tìm thấy danh mục cha');
      category.parent = parent;
    }

    return await this.categoryRepository.save(category);
  }

  // 2. Lấy toàn bộ cấu trúc cây (Sử dụng Materialized Path cực nhanh)
  async findAllTree(filter: CategoryFilter = {}) {
    const {
      search,
      sortBy = 'name',
      sortOrder = 'ASC',
      page = 1,
      limit = 20,
    } = filter;

    const qb = this.categoryRepository.createQueryBuilder('category');

    if (search) {
      qb.andWhere('(category.name ILIKE :s)', { s: `%${search}%` });
    }

    const total = await qb.getCount();
    const data = await qb
      .orderBy(`category.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    // Kết quả trả về sẽ tự động đệ quy các lồng nhau trong trường 'children'
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  // 3. Lấy danh mục cụ thể và các con của nó
  async findOneWithChildren(id: number) {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) throw new NotFoundException('Danh mục không tồn tại');

    return await this.categoryRepository.findDescendantsTree(category);
  }

  // 4. Cập nhật "siêu trường" metadata mà không mất dữ liệu cũ
  async updateMetadata(id: number, updateCategoryDto: UpdateCategoryDto) {
    // 1. Tìm bản ghi hiện tại
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category)
      throw new NotFoundException(`Không tìm thấy danh mục id: ${id}`);

    // 2. Tách metadata ra khỏi các dữ liệu khác
    const { metadata, ...otherFields } = updateCategoryDto;

    // 3. Thực hiện merge metadata an toàn
    if (metadata) {
      category.metadata = {
        ...(category.metadata || {}), // Dữ liệu cũ (nếu null thì dùng {})
        ...metadata, // Dữ liệu mới ghi đè lên
      };
    }

    // 4. Cập nhật các trường thông thường (name, description...)
    Object.assign(category, otherFields);

    // 5. Lưu lại
    return await this.categoryRepository.save(category);
  }

  // 5. Xóa danh mục (Cần lưu ý: xóa cha thì con sẽ ra sao?)
  async remove(id: number) {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['children'],
    });

    if (!category) throw new NotFoundException('Không tìm thấy để xóa');

    // Logic: Nếu có con, không cho xóa hoặc phải chuyển con sang node khác
    if (category.children && category.children.length > 0) {
      throw new BadRequestException(
        'Không thể xóa danh mục đang có danh mục con',
      );
    }

    return await this.categoryRepository.remove(category);
  }

  async importFromFile(file: UploadedCategoryFile) {
    const xlsxLib = XLSX as unknown as {
      read: (
        data: Buffer,
        options: { type: 'buffer' },
      ) => {
        Sheets: Record<string, unknown>;
        SheetNames: string[];
      };
      utils: {
        sheet_to_json: (
          sheet: unknown,
          options: { defval: string },
        ) => Array<
          Record<string, string | number | boolean | null | undefined>
        >;
      };
    };

    if (!file?.buffer) {
      throw new BadRequestException('Vui lòng upload file CSV hoặc Excel');
    }

    const fileName = String(file.originalname || '').toLowerCase();
    if (!fileName.endsWith('.csv') && !fileName.endsWith('.xlsx')) {
      throw new BadRequestException('Chỉ hỗ trợ file .csv hoặc .xlsx');
    }

    let parsedRows: Array<ReturnType<typeof normalizeCategoryImportRow>> = [];

    if (fileName.endsWith('.csv')) {
      const fileContent = file.buffer.toString('utf8');
      const rows = fileContent
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line: string) => line.split(','));

      if (rows.length === 0) {
        throw new BadRequestException('File không có dữ liệu');
      }

      const [headers, ...dataRows] = rows;
      parsedRows = dataRows.map((values: string[]) => {
        const rowObject: Record<string, string> = {};
        headers.forEach((header: string, index: number) => {
          rowObject[header.trim()] = values[index]?.trim() || '';
        });
        return normalizeCategoryImportRow(rowObject);
      });
    }

    if (fileName.endsWith('.xlsx')) {
      const workbook = xlsxLib.read(file.buffer, { type: 'buffer' });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const rows = xlsxLib.utils.sheet_to_json(sheet, {
        defval: '',
      });

      parsedRows = rows.map((row) => normalizeCategoryImportRow(row));
    }

    if (parsedRows.length === 0) {
      throw new BadRequestException('File không có dữ liệu');
    }

    const createdCategories: Category[] = [];
    const createdByName = new Map<string, Category>();

    for (const row of parsedRows) {
      if (!row.name) {
        continue;
      }

      const category = new Category();
      category.name = row.name;
      category.slug = slugify(row.name);
      category.description = row.description ?? '';
      category.isActive = row.isActive ?? true;
      category.metadata = row.metadata || {};

      if (row.parentId !== null && row.parentId !== undefined) {
        const parent = await this.categoryRepository.findOne({
          where: { id: row.parentId },
        });

        if (!parent) {
          throw new BadRequestException(
            `Không tìm thấy danh mục cha với parentId=${row.parentId} tại dòng tên "${row.name}"`,
          );
        }

        category.parent = parent;
      } else if (row.parentName) {
        const parent =
          createdByName.get(row.parentName) ||
          (await this.categoryRepository.findOne({
            where: { name: row.parentName },
          }));

        if (!parent) {
          throw new BadRequestException(
            `Không tìm thấy danh mục cha với tên "${row.parentName}" tại dòng tên "${row.name}"`,
          );
        }

        category.parent = parent;
      }

      const savedCategory = await this.categoryRepository.save(category);
      createdByName.set(savedCategory.name, savedCategory);
      createdCategories.push(savedCategory);
    }

    return {
      success: true,
      count: createdCategories.length,
      categories: createdCategories,
    };
  }
}
