import { Controller, Get, UseGuards, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard, RolesGuard } from '@task-management-api/auth';
import { Roles, CurrentUser } from '@task-management-api/utils';
import { UserRole, AuthUser } from '@task-management-api/models';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('tasks')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get task analytics (Admin only)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Task analytics data',
    schema: {
      example: {
        statusDistribution: {
          TODO: 45,
          IN_PROGRESS: 23,
          DONE: 67
        },
        averageCompletionTime: {
          value: 48,
          unit: 'hours'
        },
        userTaskCounts: [
          {
            userId: 'user1',
            email: 'user1@example.com',
            totalTasks: 25,
            completedTasks: 15,
            pendingTasks: 10
          }
        ],
        priorityDistribution: {
          HIGH: 20,
          MEDIUM: 35,
          LOW: 45
        },
        overdueTasks: 8,
        completionRate: 67.5,
        trendsLast30Days: {
          created: 150,
          completed: 120,
          averageDailyCompletion: 4
        }
      }
    }
  })
  async getTaskAnalytics() {
    return this.analyticsService.getTaskAnalytics();
  }

  @Get('dashboard')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get dashboard statistics (Admin only)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Dashboard statistics',
    schema: {
      example: {
        totalUsers: 50,
        adminCount: 3,
        regularUsers: 47,
        totalTasks: 245
      }
    }
  })
  async getDashboardStats() {
    return this.analyticsService.getDashboardStats();
  }

  @Get('user/me')
  @ApiOperation({ summary: 'Get current user analytics' })
  @ApiResponse({ 
    status: 200, 
    description: 'User analytics data',
    schema: {
      example: {
        totalTasks: 25,
        statusDistribution: {
          TODO: 10,
          IN_PROGRESS: 5,
          DONE: 10
        },
        completionRate: 40.0,
        overdueTasks: 3,
        productivityScore: 85
      }
    }
  })
  async getMyAnalytics(@CurrentUser() user: AuthUser) {
    return this.analyticsService.getUserAnalytics(user.id);
  }

  @Get('user/:userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get user analytics by ID (Admin only)' })
  @ApiResponse({ 
    status: 200, 
    description: 'User analytics data'
  })
  async getUserAnalytics(@Param('userId') userId: string) {
    return this.analyticsService.getUserAnalytics(userId);
  }
}