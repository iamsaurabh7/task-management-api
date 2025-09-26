import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { DataAccessModule } from '@task-management-api/data-access';
import { AuthModule } from '@task-management-api/auth';

@Module({
  imports: [DataAccessModule, AuthModule],
  controllers: [TasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
