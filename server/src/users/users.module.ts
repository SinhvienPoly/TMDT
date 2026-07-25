import { Module } from '@nestjs/common';

import { DatabaseModule } from 'common/lib/database.module';
import { CaslModule } from 'common/casl/casl.module';
import { UsersController } from './users.controller';
import { userProviders } from './user.providers';
import { UsersService } from './users.service';

@Module({
  imports: [DatabaseModule, CaslModule],
  controllers: [UsersController],
  providers: [UsersService, ...userProviders],
  exports: [UsersService],
})
export class UsersModule {}
