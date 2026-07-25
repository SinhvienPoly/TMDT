import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';

import { Product } from 'products/entities/product.entity';

export interface VariantAttributes {
  [key: string]: string | number;
}

@Entity()
export class ProductVariant {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  color!: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  colorHex!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  size!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  material!: string;

  @Column({ type: 'jsonb', nullable: true })
  attributes!: Record<string, string>;

  @Column({ type: 'varchar', length: 300, nullable: true })
  displayName!: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  sku?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  barcode!: string;

  @Column({ type: 'integer', nullable: true })
  price!: number;

  @Column({ type: 'integer', nullable: true })
  salePrice!: number;

  @Column({ type: 'integer', default: 0 })
  priceAdjustment!: number;

  @Column({ type: 'integer', default: 0 })
  stockQuantity!: number;

  @Column({ type: 'integer', default: 0 })
  reservedQuantity!: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl!: string;

  @Column({ type: 'integer', nullable: true })
  weightGram!: number;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'boolean', default: false })
  isDefault!: boolean;

  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;

  @Column({ type: 'bigint' })
  productId!: number;

  @ManyToOne(() => Product, (p) => p.variants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  get availableStock(): number {
    return Math.max(0, this.stockQuantity - this.reservedQuantity);
  }
  get isInStock(): boolean {
    return this.availableStock > 0;
  }
}
