import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Tree,
  TreeChildren,
  TreeParent,
  UpdateDateColumn,
} from 'typeorm';

import { Product } from 'products/entities/product.entity';

@Entity('category')
@Tree('materialized-path')
export class Category {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ example: 1 })
  @Column({ length: 255 })
  name!: string;

  @ApiProperty({ example: 'ao-thun' })
  @Column({ unique: true })
  slug!: string;

  @ApiProperty({ example: 'Áo thun nam nữ' })
  @Column({ type: 'text', nullable: true })
  description!: string;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isActive!: boolean;

  // Relationship product
  @OneToMany(() => Product, (product) => product.category)
  products!: Product[];

  // "Siêu trường dữ liệu" - Metadata lưu trữ dưới dạng JSONB
  // Cho phép lưu các thuộc tính động như icon, màu sắc, SEO tags...
  @ApiProperty({
    example: {
      icon: 'shirt',
      color: 'blue',
      seoTags: ['áo thun', 'nam', 'nữ'],
    },
  })
  @Column({ type: 'jsonb', nullable: true })
  metadata!: Record<string, string | number | boolean | undefined>;

  @TreeChildren()
  children!: Category[];

  @TreeParent()
  parent!: Category;

  @ApiProperty()
  @CreateDateColumn()
  createdAt!: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt!: Date;
}
