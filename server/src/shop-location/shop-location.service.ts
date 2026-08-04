import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';

import {
  CreateShopLocationDto,
  ShopQueryDto,
} from './dto/create-shop-location.dto';
import { UpdateShopLocationDto } from './dto/update-shop-location.dto';
import {
  ShopLocation,
  ShopStatus,
  ShopType,
} from './entities/shop-location.entity';
import { SHOP_LOCATION_REPOSITORY } from 'common/const';

@Injectable()
export class ShopLocationService {
  constructor(
    @Inject(SHOP_LOCATION_REPOSITORY)
    private shopLocationRepository: Repository<ShopLocation>,
  ) {}

  // Tạo mới một cửa hàng, kho hàng hoặc địa điểm kinh doanh
  async createShop(
    createShopLocationDto: CreateShopLocationDto,
  ): Promise<ShopLocation> {
    const newShop = this.shopLocationRepository.create(createShopLocationDto);

    const savedShop = await this.shopLocationRepository.save(newShop);

    return savedShop;
  }

  // Cập nhật toàn bộ thông tin cửa hàng, kho hàng hoặc địa điểm kinh doanh
  async updateShop(
    id: number,
    updateShopLocationDto: UpdateShopLocationDto,
  ): Promise<ShopLocation | null> {
    const shop = await this.findOne(id);
    if (!shop) {
      throw new NotFoundException(`Không tìm thấy cửa hàng/kho: ${id}`);
    }

    await this.shopLocationRepository.update(id, { ...updateShopLocationDto });

    return this.findOne(id);
  }

  // Cập nhật trạng thái hoạt động của cửa hàng, kho hàng hoặc địa điểm kinh doanh
  async updateShopStatus(
    id: number,
    status: ShopStatus,
  ): Promise<ShopLocation | null> {
    const shop = await this.findOne(id);
    if (!shop) {
      throw new NotFoundException(`Không tìm thấy cửa hàng/kho: ${id}`);
    }

    await this.shopLocationRepository.update(id, { status });

    return this.findOne(id);
  }

  // Cập nhật định dạng cửa hàng, kho hàng hoặc địa điểm kinh doanh (ví dụ: main_warehouse, branch, pickup_point, partner)
  async updateShopType(
    id: number,
    type: ShopType,
  ): Promise<ShopLocation | null> {
    const shop = await this.findOne(id);
    if (!shop) {
      throw new NotFoundException(`Không tìm thấy cửa hàng/kho: ${id}`);
    }

    await this.shopLocationRepository.update(id, { type });

    return this.findOne(id);
  }

  // Tìm kiếm cửa hàng, kho hàng hoặc địa điểm kinh doanh theo các tiêu chí

  async findShops(query: ShopQueryDto): Promise<ShopLocation[]> {
    const {
      shopId,
      name,
      type,
      status,
      streetAddress,
      ward,
      district,
      city,
      sortBy = 'name',
      sortOrder = 'ASC',
    } = query;

    const qb = this.shopLocationRepository.createQueryBuilder('v');

    if (shopId) qb.andWhere('v.id = :id', { shopId });

    if (name)
      qb.andWhere('LOWER(v.name) LIKE :name', {
        name: `%${name.toLowerCase()}%`,
      });

    if (type)
      qb.andWhere('LOWER(v.type) LIKE :type', {
        type: `%${type.toLowerCase()}%`,
      });

    if (status)
      qb.andWhere('LOWER(v.status) LIKE :status', {
        status: `%${status.toLowerCase()}%`,
      });

    if (streetAddress)
      qb.andWhere('LOWER(v.streetAddress) LIKE :streetAddress', {
        streetAddress: `%${streetAddress.toLowerCase()}%`,
      });

    if (ward)
      qb.andWhere('LOWER(v.ward) LIKE :ward', {
        ward: `%${ward.toLowerCase()}%`,
      });

    if (district)
      qb.andWhere('LOWER(v.district) LIKE :district', {
        district: `%${district.toLowerCase()}%`,
      });

    if (city)
      qb.andWhere('LOWER(v.city) LIKE :city', {
        city: `%${city.toLowerCase()}%`,
      });

    qb.orderBy(`v.${sortBy}`, sortOrder);
    return qb.getMany();
  }

  // Tìm kiếm duy nhất cửa hàng, kho hàng hoặc địa điểm kinh doanh theo ID
  async findOne(id: number): Promise<ShopLocation | null> {
    const shop = await this.shopLocationRepository.findOne({ where: { id } });

    if (!shop) {
      throw new NotFoundException(`Không tìm thấy cửa hàng/kho: ${id}`);
    }

    return shop;
  }

  // Tìm kiếm cửa hàng, kho hàng hoặc địa điểm kinh doanh theo code
  async findByCode(code: string): Promise<ShopLocation | null> {
    const shop = await this.shopLocationRepository.findOne({ where: { code } });

    if (!shop) {
      throw new NotFoundException(`Không tìm thấy cửa hàng/kho code: ${code}`);
    }
    return shop;
  }

  // ─── Xoá ─────────────────────────────────────────────────────────────────
  async remove(id: number): Promise<void> {
    const shop = await this.findOne(id);
    if (!shop) {
      throw new NotFoundException(`Không tìm thấy cửa hàng/kho: ${id}`);
    }
    await this.shopLocationRepository.delete(id);
  }
}
