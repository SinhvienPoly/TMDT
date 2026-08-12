import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository, DataSource, In } from 'typeorm';
import { ProductVariant } from './entities/product-variant.entity';
import {
  CreateProductVariantDto,
  UpdateProductVariantDto,
  BulkCreateVariantDto,
  UpdateVariantStockDto,
  UpdateVariantPriceDto,
  ReorderVariantsDto,
  VariantQueryDto,
} from './dto/create-product-variant.dto';
import { DATA_SOURCE, PRODUCT_VARIANT_REPOSITORY } from 'common/const';

@Injectable()
export class ProductVariantService {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly repo: Repository<ProductVariant>,

    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
  ) {}

  // ─── Tạo mới ─────────────────────────────────────────────────────────────

  async create(dto: CreateProductVariantDto): Promise<ProductVariant> {
    const existingSku = await this.repo.findOne({
      where: { sku: dto.sku },
    });

    if (existingSku) throw new ConflictException(`SKU "${dto.sku}" đã tồn tại`);

    this.validatePrice(dto.price, dto.salePrice);

    const variant = this.repo.create({
      ...dto,
      stockQuantity: dto.stockQuantity ?? 0,
      sortOrder: dto.sortOrder ?? 0,
    });
    return this.repo.save(variant);
  }

  async bulkCreate(dto: BulkCreateVariantDto): Promise<ProductVariant[]> {
    const existingSku = await this.repo.findOne({
      where: { sku: dto.sku },
    });

    if (existingSku) throw new ConflictException(`SKU "${dto.sku}" đã tồn tại`);

    return this.dataSource.transaction(async (manager) => {
      const variants = dto.variants.map((v, idx) =>
        manager.create(ProductVariant, {
          ...v,
          productId: dto.productId,
          stockQuantity: v.stockQuantity ?? 0,
          sortOrder: v.sortOrder ?? idx,
        }),
      );
      return manager.save(ProductVariant, variants);
    });
  }

  // ─── Tìm kiếm ────────────────────────────────────────────────────────────

  async findAll(query: VariantQueryDto): Promise<ProductVariant[]> {
    const {
      productId,
      isActive,
      isDefault,
      inStock,
      sortBy = 'sortOrder',
      sortOrder = 'ASC',
    } = query;

    const qb = this.repo.createQueryBuilder('v');

    if (productId) qb.andWhere('v.productId = :productId', { productId });
    if (isActive !== undefined)
      qb.andWhere('v.isActive = :isActive', { isActive });
    if (isDefault !== undefined)
      qb.andWhere('v.isDefault = :isDefault', { isDefault });
    if (inStock) qb.andWhere('(v.stockQuantity - v.reservedQuantity) > 0');

    qb.orderBy(`v.${sortBy}`, sortOrder);
    return qb.getMany();
  }

  async findByProduct(productId: number): Promise<ProductVariant[]> {
    return this.repo.find({
      where: { productId },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  async findOne(id: number): Promise<ProductVariant> {
    const variant = await this.repo.findOne({ where: { id } });
    if (!variant)
      throw new NotFoundException(`Không tìm thấy biến thể ID: ${id}`);
    return variant;
  }

  async findBySku(sku: string): Promise<ProductVariant> {
    const variant = await this.repo.findOne({ where: { sku } });
    if (!variant)
      throw new NotFoundException(`Không tìm thấy biến thể SKU: ${sku}`);
    return variant;
  }

  async findByBarcode(barcode: string): Promise<ProductVariant> {
    const variant = await this.repo.findOne({ where: { barcode } });
    if (!variant)
      throw new NotFoundException(
        `Không tìm thấy biến thể barcode: ${barcode}`,
      );
    return variant;
  }

  // ─── Cập nhật ─────────────────────────────────────────────────────────────

  async update(
    id: number,
    dto: UpdateProductVariantDto,
  ): Promise<ProductVariant> {
    const variant = await this.findOne(id);

    if (dto.sku && dto.sku !== variant.sku) {
      await this.assertSkuUnique(dto.sku);
    }

    const effectivePrice = dto.price ?? variant.price;
    const effectiveSalePrice = dto.salePrice ?? variant.salePrice;
    this.validatePrice(effectivePrice, effectiveSalePrice);

    await this.repo.update(id, { ...dto });
    return this.findOne(id);
  }

  async updatePrice(
    id: number,
    dto: UpdateVariantPriceDto,
  ): Promise<ProductVariant> {
    const variant = await this.findOne(id);
    this.validatePrice(
      dto.price ?? variant.price,
      dto.salePrice ?? variant.salePrice,
    );
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async updateStock(
    id: number,
    dto: UpdateVariantStockDto,
  ): Promise<ProductVariant> {
    const variant = await this.findOne(id);
    const newStock = variant.stockQuantity + dto.quantity;
    if (newStock < 0) {
      throw new BadRequestException(
        `Tồn kho không đủ. Hiện có: ${variant.stockQuantity}, cần xuất: ${Math.abs(dto.quantity)}`,
      );
    }
    await this.repo.update(id, { stockQuantity: newStock });
    return this.findOne(id);
  }

  async setDefault(
    productId: number,
    variantId: number,
  ): Promise<ProductVariant> {
    await this.findOne(variantId);
    await this.repo.update({ productId }, { isDefault: false });
    await this.repo.update(variantId, { isDefault: true });
    return this.findOne(variantId);
  }

  async activate(id: number): Promise<ProductVariant> {
    await this.findOne(id);
    await this.repo.update(id, { isActive: true });
    return this.findOne(id);
  }

  async deactivate(id: number): Promise<ProductVariant> {
    await this.findOne(id);
    await this.repo.update(id, { isActive: false });
    return this.findOne(id);
  }

  async reorder(dto: ReorderVariantsDto): Promise<{ updated: number }> {
    await this.dataSource.transaction(async (manager) => {
      for (const item of dto.items) {
        await manager.update(ProductVariant, item.id, {
          sortOrder: item.sortOrder,
        });
      }
    });
    return { updated: dto.items.length };
  }

  async clone(id: number, newSku: string): Promise<ProductVariant> {
    const original = await this.findOne(id);
    await this.assertSkuUnique(newSku);

    const cloned = this.repo.create({
      ...original,
      id: undefined,
      sku: newSku,
      barcode: null!,
      isDefault: false,
      stockQuantity: 0,
      reservedQuantity: 0,
    });
    return this.repo.save(cloned);
  }

  // ─── Xoá ─────────────────────────────────────────────────────────────────

  async remove(id: number): Promise<void> {
    const variant = await this.findOne(id);
    if (variant.isDefault) {
      throw new BadRequestException(
        'Không thể xoá biến thể mặc định. Hãy đặt biến thể khác làm mặc định trước.',
      );
    }
    await this.repo.delete(id);
  }

  async bulkRemove(ids: number[]): Promise<{ deleted: number }> {
    const defaults = await this.repo.find({
      where: { id: In(ids), isDefault: true },
    });
    if (defaults.length) {
      throw new BadRequestException(
        `Các biến thể mặc định không thể xoá: ${defaults.map((d) => d.id).join(', ')}`,
      );
    }
    await this.repo.delete(ids);
    return { deleted: ids.length };
  }

  // ─── Thống kê ─────────────────────────────────────────────────────────────

  async getStats(productId: number) {
    const variants = await this.repo.find({ where: { productId } });

    const totalStock = variants.reduce((s, v) => s + v.stockQuantity, 0);
    const totalReserved = variants.reduce((s, v) => s + v.reservedQuantity, 0);
    const totalAvailable = variants.reduce((s, v) => s + v.availableStock, 0);
    const prices = variants.map((v) => v.price).filter(Boolean);
    const inStockCount = variants.filter((v) => v.isInStock).length;
    const outOfStock = variants.filter((v) => !v.isInStock).length;

    return {
      productId,
      totalVariants: variants.length,
      activeVariants: variants.filter((v) => v.isActive).length,
      inStockCount,
      outOfStockCount: outOfStock,
      totalStock,
      totalReserved,
      totalAvailable,
      priceRange: prices.length
        ? { min: Math.min(...prices), max: Math.max(...prices) }
        : null,
    };
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private async assertSkuUnique(sku: string | undefined): Promise<void> {
    const existing = await this.repo.findOne({ where: { sku } });
    if (existing) throw new ConflictException(`SKU "${sku}" đã tồn tại`);
  }

  private validatePrice(price?: number, salePrice?: number): void {
    if (price && salePrice && salePrice >= price) {
      throw new BadRequestException('Giá khuyến mãi phải nhỏ hơn giá gốc');
    }
  }
}
