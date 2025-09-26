import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema, Task, TaskSchema } from '@task-management-api/models';
import { UserRepository } from './repositories/user.repository';
import { TaskRepository } from './repositories/task.repository';
import { databaseProviders } from './database/database.providers';

@Module({
  imports: [
    MongooseModule.forRootAsync(databaseProviders),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Task.name, schema: TaskSchema },
    ]),
  ],
  providers: [UserRepository, TaskRepository],
  exports: [
    MongooseModule,
    UserRepository,
    TaskRepository,
  ],
})
export class DataAccessModule {}
