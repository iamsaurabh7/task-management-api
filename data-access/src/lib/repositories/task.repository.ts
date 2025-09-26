import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Task, TaskDocument, TaskStatus } from '@task-management-api/models';
import { BaseRepository } from './base.repository';

@Injectable()
export class TaskRepository extends BaseRepository<TaskDocument> {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>
  ) {
    super(taskModel);
  }

  async findByUserId(userId: string): Promise<TaskDocument[]> {
    return this.find({ userId });
  }

  async findUserTasksWithPagination(
    userId: string,
    filterQuery: any = {},
    page: number = 1,
    limit: number = 10,
    sortBy: string = 'createdAt',
    order: 'asc' | 'desc' = 'desc'
  ): Promise<{ data: TaskDocument[]; total: number }> {
    const query = { ...filterQuery, userId };
    return this.findWithPagination(query, page, limit, sortBy, order);
  }

  async findOverdueTasks(): Promise<TaskDocument[]> {
    return this.find({
      dueDate: { $lt: new Date() },
      status: { $ne: TaskStatus.DONE },
    });
  }

  async completeTask(taskId: string): Promise<TaskDocument | null> {
    return this.update(
      { _id: taskId },
      {
        status: TaskStatus.DONE,
        completedAt: new Date(),
      }
    );
  }

  async getTaskStatsByStatus(): Promise<any> {
    return this.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);
  }

  async getTaskStatsByPriority(): Promise<any> {
    return this.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);
  }

  async getAverageCompletionTime(): Promise<any> {
    return this.aggregate([
      {
        $match: {
          status: TaskStatus.DONE,
          completedAt: { $exists: true },
        },
      },
      {
        $project: {
          completionTime: {
            $subtract: ['$completedAt', '$createdAt'],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgCompletionTime: { $avg: '$completionTime' },
        },
      },
    ]);
  }

  async getTaskCountsByUser(): Promise<any> {
    return this.aggregate([
      {
        $group: {
          _id: '$userId',
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: {
              $cond: [{ $eq: ['$status', TaskStatus.DONE] }, 1, 0],
            },
          },
          pendingTasks: {
            $sum: {
              $cond: [{ $ne: ['$status', TaskStatus.DONE] }, 1, 0],
            },
          },
        },
      },
    ]);
  }

  async getTaskTrends(days: number = 30): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$createdAt',
            },
          },
          created: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $eq: ['$status', TaskStatus.DONE] }, 1, 0],
            },
          },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);
  }
}