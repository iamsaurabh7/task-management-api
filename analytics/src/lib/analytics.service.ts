import { Injectable } from '@nestjs/common';
import { TaskRepository, UserRepository } from '@task-management-api/data-access';
import { TaskStatus } from '@task-management-api/models';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async getTaskAnalytics() {
    const [
      statusDistribution,
      priorityDistribution,
      averageCompletionTime,
      userTaskCounts,
      overdueTasks,
      trends,
    ] = await Promise.all([
      this.taskRepository.getTaskStatsByStatus(),
      this.taskRepository.getTaskStatsByPriority(),
      this.taskRepository.getAverageCompletionTime(),
      this.taskRepository.getTaskCountsByUser(),
      this.taskRepository.findOverdueTasks(),
      this.taskRepository.getTaskTrends(30),
    ]);

    // Calculate completion rate
    const totalTasks = statusDistribution.reduce((sum, item) => sum + item.count, 0);
    const completedTasks = statusDistribution.find(s => s._id === TaskStatus.DONE)?.count || 0;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    // Format status distribution
    const statusData = {
      TODO: 0,
      IN_PROGRESS: 0,
      DONE: 0,
    };
    statusDistribution.forEach(item => {
      if (item._id) {
        statusData[item._id] = item.count;
      }
    });

    // Format priority distribution
    const priorityData = {
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };
    priorityDistribution.forEach(item => {
      if (item._id) {
        priorityData[item._id] = item.count;
      }
    });

    // Calculate average completion time in hours
    const avgTime = averageCompletionTime[0]?.avgCompletionTime || 0;
    const avgTimeInHours = avgTime / (1000 * 60 * 60);

    // Format user task counts with user details
    const userTaskDetails = await Promise.all(
      userTaskCounts.map(async (userStats) => {
        const user = await this.userRepository.findById(userStats._id);
        return {
          userId: userStats._id,
          email: user?.email || 'Unknown',
          totalTasks: userStats.totalTasks,
          completedTasks: userStats.completedTasks,
          pendingTasks: userStats.pendingTasks,
        };
      })
    );

    // Calculate trends
    const trendsData = trends.reduce((acc, day) => {
      acc.created += day.created;
      acc.completed += day.completed;
      return acc;
    }, { created: 0, completed: 0 });

    const averageDailyCompletion = trends.length > 0
      ? trendsData.completed / trends.length
      : 0;

    return {
      statusDistribution: statusData,
      priorityDistribution: priorityData,
      averageCompletionTime: {
        value: Math.round(avgTimeInHours * 10) / 10,
        unit: 'hours',
      },
      userTaskCounts: userTaskDetails,
      overdueTasks: overdueTasks.length,
      completionRate: Math.round(completionRate * 10) / 10,
      trendsLast30Days: {
        created: trendsData.created,
        completed: trendsData.completed,
        averageDailyCompletion: Math.round(averageDailyCompletion * 10) / 10,
      },
    };
  }

  async getUserAnalytics(userId: string) {
    const tasks = await this.taskRepository.findByUserId(userId);
    
    const statusDistribution = {
      TODO: tasks.filter(t => t.status === TaskStatus.TODO).length,
      IN_PROGRESS: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
      DONE: tasks.filter(t => t.status === TaskStatus.DONE).length,
    };

    const completionRate = tasks.length > 0 
      ? (statusDistribution.DONE / tasks.length) * 100 
      : 0;

    const overdueTasks = tasks.filter(t => 
      t.dueDate && 
      new Date(t.dueDate) < new Date() && 
      t.status !== TaskStatus.DONE
    );

    // Calculate productivity score (simple metric based on completion rate and overdue tasks)
    const productivityScore = Math.max(
      0, 
      Math.min(100, completionRate - (overdueTasks.length * 5))
    );

    return {
      totalTasks: tasks.length,
      statusDistribution,
      completionRate: Math.round(completionRate * 10) / 10,
      overdueTasks: overdueTasks.length,
      productivityScore: Math.round(productivityScore),
    };
  }

  async getDashboardStats() {
    const [userStats, taskStats] = await Promise.all([
      this.userRepository.getUserStats(),
      this.taskRepository.count(),
    ]);

    const totalUsers = userStats.reduce((sum, item) => sum + item.count, 0);
    const adminCount = userStats.find(s => s._id === 'ADMIN')?.count || 0;

    return {
      totalUsers,
      adminCount,
      regularUsers: totalUsers - adminCount,
      totalTasks: taskStats,
    };
  }
}