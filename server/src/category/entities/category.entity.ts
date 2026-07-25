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
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 255 })
  name!: string;

  @Column({ unique: true })
  slug!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ default: true })
  isActive!: boolean;

  // Relationship product
  @OneToMany(() => Product, (product) => product.category)
  products!: Product[];

  // "Siêu trường dữ liệu" - Metadata lưu trữ dưới dạng JSONB
  // Cho phép lưu các thuộc tính động như icon, màu sắc, SEO tags...

  @Column({ type: 'jsonb', nullable: true })
  metadata!: Record<string, string | number | boolean | undefined>;

  @TreeChildren()
  children!: Category[];

  @TreeParent()
  parent!: Category;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
