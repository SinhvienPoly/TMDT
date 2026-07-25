import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { ProductVariant } from 'product-variant/entities/product-variant.entity';
import { Product, ProductStatus } from './entities/product.entity';
// import { Inventory } from 'inventory/entities/inventory.entity';
// import { UpdateProductDto } from './dto/update-product.dto';
import {
  CreateProductDto,
  // CreateProductVariantDto,
} from './dto/create-product.dto';

import {
  DATA_SOURCE,
  PRODUCT_REPOSITORY,
  // PRODUCT_VARIANT_REPOSITORY,
} from 'common/const';
import { generateRandom } from 'common/utils/generateRandomSku';
import { InventoryStock } from 'inventory/entities/inventory-stock.entity';

export interface ProductFilter {
  status?: ProductStatus;
  categoryId?: number;
  shopLocationId?: number;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'price' | 'createdAt' | 'soldCount' | 'averageRating' | 'viewCount';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedProducts {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Các relation load cùng product
const PRODUCT_RELATIONS = ['category', 'variants', 'images'];

@Injectable()
export class ProductsService {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private productRepository: Repository<Product>,

    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
  ) {}

  async create(dto: CreateProductDto): Promise<Product | null> {
    const slug = dto.slug || this.generateSlug(dto.name);
    const existingSlug = await this.productRepository.findOne({
      where: { slug },
    });
    if (existingSlug) throw new ConflictException(`Slug "${slug}" đã tồn tại`);

    if (dto.salePrice && dto.salePrice >= dto.price) {
      throw new BadRequestException('Giá khuyến mãi phải nhỏ hơn giá gốc');
    }

    return this.dataSource.transaction(async (manager) => {
      const product = manager.create(Product, {
        ...dto,
        slug,
        sku: generateRandom(),
        stockQuantity: dto.stockQuantity ?? 0,
        costPrice: dto.costPrice ?? 0,
      });
      const saved = await manager.save(Product, product);

      // Tạo biến thể nếu có
      if (dto.variants?.length) {
        for (const variantDto of dto.variants) {
          const variant = manager.create(ProductVariant, {
            ...variantDto,
            sku: generateRandom('PROD-VAR'),
            productId: saved.id,
            displayName: this.buildVariantName(variantDto as ProductVariant),
          });
          await manager.save(ProductVariant, variant);

          const inventory = manager.create(InventoryStock, {
            variantId: variant.id,
            productId: saved.id,
          });

          await manager.save(InventoryStock, inventory);
        }
      } else {
        const inventory = manager.create(InventoryStock, {
          productId: product.id,
        });

        await manager.save(InventoryStock, inventory);
      }

      return this.loadProduct(saved.id, manager);
    });
  }

  // ─── READ ────────────────────────────────────────────────────────────────

  async findAll(filter: ProductFilter = {}): Promise<PaginatedProducts> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      search,
      status,
      categoryId,
      shopLocationId,
      brand,
      minPrice,
      maxPrice,
      isFeatured,
    } = filter;

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      // Chỉ load ảnh bìa trong danh sách (tránh N+1 nặng)
      .leftJoinAndSelect('product.images', 'images', 'images.isCover = true')
      .where('product.deletedAt IS NULL');

    if (status) qb.andWhere('product.status = :status', { status });
    if (categoryId)
      qb.andWhere('product.categoryId = :categoryId', { categoryId });
    if (shopLocationId)
      qb.andWhere('product.shopLocationId = :shopLocationId', {
        shopLocationId,
      });
    if (brand) qb.andWhere('LOWER(product.brand) = LOWER(:brand)', { brand });
    if (isFeatured !== undefined)
      qb.andWhere('product.isFeatured = :isFeatured', { isFeatured });
    if (minPrice !== undefined)
      qb.andWhere('product.price >= :minPrice', { minPrice });
    if (maxPrice !== undefined)
      qb.andWhere('product.price <= :maxPrice', { maxPrice });
    if (search) {
      qb.andWhere(
        '(product.name ILIKE :s OR product.sku ILIKE :s OR product.brand ILIKE :s OR product.shortDescription ILIKE :s)',
        { s: `%${search}%` },
      );
    }

    const total = await qb.getCount();
    const data = await qb
      .orderBy(`product.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id, deletedAt: null! },
      relations: PRODUCT_RELATIONS,
      order: {
        // Sắp xếp ảnh: bìa trước, theo sortOrder
        images: { isCover: 'DESC', sortOrder: 'ASC' },
        // Sắp xếp biến thể theo thứ tự
        variants: { sortOrder: 'ASC', isDefault: 'DESC' },
      },
    });

    if (!product)
      throw new NotFoundException(`Không tìm thấy sản phẩm ID: ${id}`);

    await this.productRepository.increment({ id }, 'viewCount', 1);
    return product;
  }

  async findBySlug(slug: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { slug, deletedAt: null! },
      relations: PRODUCT_RELATIONS,
      order: {
        images: { isCover: 'DESC', sortOrder: 'ASC' },
        variants: { sortOrder: 'ASC', isDefault: 'DESC' },
      },
    });

    if (!product)
      throw new NotFoundException(`Không tìm thấy sản phẩm: ${slug}`);

    await this.productRepository.increment({ id: product.id }, 'viewCount', 1);
    return product;
  }

  async getFeatured(limit = 10): Promise<Product[]> {
    return this.productRepository.find({
      where: {
        isFeatured: true,
        status: ProductStatus.ACTIVE,
        deletedAt: null!,
      },
      // Danh sách nổi bật: load ảnh bìa + category
      relations: ['images', 'category'],
      order: {
        soldCount: 'DESC',
        images: { isCover: 'DESC', sortOrder: 'ASC' },
      },
      take: limit,
    });
  }

  // ─── UPDATE ──────────────────────────────────────────────────────────────

  async update(id: number, dto: Partial<CreateProductDto>): Promise<Product> {
    const product = await this.findOne(id);

    if (dto.salePrice && dto.salePrice >= (dto.price ?? product.price)) {
      throw new BadRequestException('Giá khuyến mãi phải nhỏ hơn giá gốc');
    }

    await this.productRepository.update(id, dto);
    return this.findOne(id);
  }

  // ─── DELETE ──────────────────────────────────────────────────────────────

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.productRepository.softDelete(id);
  }

  // ─── HELPERS ─────────────────────────────────────────────────────────────

  /** Load product đầy đủ trong transaction */
  private async loadProduct(
    id: number,
    manager: EntityManager,
  ): Promise<Product | null> {
    return manager.findOne(Product, {
      where: { id },
      relations: PRODUCT_RELATIONS,
      order: {
        images: { isCover: 'DESC', sortOrder: 'ASC' },
        variants: { sortOrder: 'ASC' },
      },
    });
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  private buildVariantName(variant: ProductVariant): string {
    const parts = [variant.color, variant.size].filter(Boolean);
    return parts.join(' / ') || 'Mặc định';
  }
}
