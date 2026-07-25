import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';

@Entity('product_images')
export class ProductImage {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: number;

  @Column({ type: 'varchar', length: 1000, comment: 'URL ảnh gốc' })
  url!: string;

  @Column({
    type: 'varchar',
    length: 1000,
    nullable: true,
    comment: 'URL thumbnail',
  })
  thumbnailUrl!: string;

  @Column({
    type: 'varchar',
    length: 1000,
    nullable: true,
    comment: 'URL medium',
  })
  mediumUrl!: string;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: 'Alt text' })
  altText!: string;

  @Column({ type: 'boolean', default: false, comment: 'Ảnh bìa sản phẩm' })
  isCover!: boolean;

  @Column({ type: 'bigint', nullable: true, comment: 'ID biến thể' })
  variantId!: number;

  @Column({
    type: 'varchar',
    length: 10,
    default: 'image',
    comment: 'image | video',
  })
  mediaType!: string;

  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;

  @Column({ type: 'bigint' })
  productId!: number;

  @ManyToOne(() => Product, (product) => product.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @CreateDateColumn()
  createdAt!: Date;
}
