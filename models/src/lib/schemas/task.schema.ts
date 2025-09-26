import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { TaskStatus } from '../enums/task-status.enum';
import { TaskPriority } from '../enums/task-priority.enum';
import { User } from './user.schema';

export type TaskDocument = Task & Document;

@Schema({
  timestamps: true,
  collection: 'tasks',
})
export class Task {
  @Prop({
    required: true,
    trim: true,
  })
  title: string;

  @Prop({
    trim: true,
  })
  description?: string;

  @Prop({
    type: String,
    enum: TaskStatus,
    default: TaskStatus.TODO,
    index: true,
  })
  status: TaskStatus;

  @Prop({
    type: String,
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
    index: true,
  })
  priority: TaskPriority;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  assignedTo?: string;

  @Prop({
    type: Date,
    index: true,
  })
  dueDate?: Date;

  @Prop({
    type: [String],
    default: [],
  })
  tags: string[];

  @Prop({
    type: Date,
  })
  completedAt?: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);