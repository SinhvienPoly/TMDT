import { Injectable } from '@nestjs/common';
import { CreateShopLocationDto } from './dto/create-shop-location.dto';
import { UpdateShopLocationDto } from './dto/update-shop-location.dto';

@Injectable()
export class ShopLocationService {
  create(createShopLocationDto: CreateShopLocationDto) {
    return 'This action adds a new shopLocation';
  }

  findAll() {
    return `This action returns all shopLocation`;
  }

  findOne(id: number) {
    return `This action returns a #${id} shopLocation`;
  }

  update(id: number, updateShopLocationDto: UpdateShopLocationDto) {
    return `This action updates a #${id} shopLocation`;
  }

  remove(id: number) {
    return `This action removes a #${id} shopLocation`;
  }
}
