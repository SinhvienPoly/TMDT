import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Role } from 'common/enums/role.enum';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class User {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty()
  @Column({ nullable: true, unique: true })
  username!: string;

  @ApiProperty()
  @Column({ unique: true })
  email!: string;

  @Exclude()
  @Column()
  password!: string;

  @ApiProperty()
  @Column({ type: 'enum', enum: Role, array: true, default: [Role.USER] })
  roles!: Role[];

  @ApiProperty()
  @Column({ default: false })
  isAdmin!: boolean;

  @ApiProperty()
  @CreateDateColumn()
  createdAt!: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt!: Date;
}
