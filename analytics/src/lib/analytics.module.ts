import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { DataAccessModule } from '@task-management-api/data-access';
import { AuthModule } from '@task-management-api/auth';

@Module({
  imports: [DataAccessModule, AuthModule],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
