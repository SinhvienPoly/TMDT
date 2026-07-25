import { Module } from '@nestjs/common';

import { databaseProviders } from 'common/lib/database.providers';
import { DatabaseModule } from 'common/lib/database.module';
import { CategoryController } from './category.controller';
import { categoryProviders } from './category.providers';
import { CategoryService } from './category.service';

@Module({
  imports: [DatabaseModule],
  controllers: [CategoryController],
  providers: [CategoryService, ...categoryProviders, ...databaseProviders],
  exports: [CategoryService],
})
export class CategoryModule {}
