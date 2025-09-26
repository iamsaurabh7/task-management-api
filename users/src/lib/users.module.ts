import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { DataAccessModule } from '@task-management-api/data-access';
import { AuthModule } from '@task-management-api/auth';

@Module({
  imports: [DataAccessModule, AuthModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
