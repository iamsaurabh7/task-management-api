import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE, APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

// Import all feature modules
import { DataAccessModule } from '@task-management-api/data-access';
import { AuthModule } from '@task-management-api/auth';
import { UsersModule } from '@task-management-api/users';
import { TasksModule } from '@task-management-api/tasks';
import { AnalyticsModule } from '@task-management-api/analytics';
import { UtilsModule } from '@task-management-api/utils';

// Import guards, pipes, filters, interceptors
import { JwtAuthGuard } from '@task-management-api/auth';
import {
  AllExceptionsFilter,
  CustomValidationPipe,
  LoggingInterceptor,
  TransformInterceptor,
} from '@task-management-api/utils';

import { envConfig } from '@task-management-api/data-access';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // Config Module
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [() => envConfig],
    }),
    
    // Rate Limiting
    ThrottlerModule.forRoot([{
      ttl: envConfig.THROTTLE_TTL * 1000,
      limit: envConfig.THROTTLE_LIMIT,
    }]),
    
    // Feature Modules
    DataAccessModule,
    UtilsModule,
    AuthModule,
    UsersModule,
    TasksModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    
    // Global Exception Filter
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    
    // Global Validation Pipe
    {
      provide: APP_PIPE,
      useClass: CustomValidationPipe,
    },
    
    // Global Guards
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    
    // Global Interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}