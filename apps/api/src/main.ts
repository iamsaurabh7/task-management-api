import { Logger, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as helmet from 'helmet';
import compression from 'compression';

import { AppModule } from './app/app.module';
import { envConfig } from '@task-management-api/data-access';
import { CustomValidationPipe, AllExceptionsFilter } from '@task-management-api/utils';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    cors: {
      origin: envConfig.CORS_ORIGIN,
      credentials: envConfig.CORS_CREDENTIALS,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    },
  });

  // Global prefix
  const globalPrefix = envConfig.API_PREFIX || 'api';
  app.setGlobalPrefix(globalPrefix);

  // API versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: envConfig.API_VERSION || 'v1',
  });

  // Security middlewares
  if (envConfig.HELMET_ENABLED) {
    app.use(helmet.default());
  }

  // Compression
  if (envConfig.COMPRESSION_ENABLED) {
    app.use(compression());
  }

  // Global pipes and filters (backup if not working from module)
  app.useGlobalPipes(new CustomValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger documentation
  if (envConfig.SWAGGER_ENABLED) {
    const config = new DocumentBuilder()
      .setTitle(envConfig.SWAGGER_TITLE)
      .setDescription(envConfig.SWAGGER_DESCRIPTION)
      .setVersion(envConfig.SWAGGER_VERSION)
      .addBearerAuth()
      .addTag('Authentication', 'User authentication endpoints')
      .addTag('Users', 'User management endpoints')
      .addTag('Tasks', 'Task management endpoints')
      .addTag('Analytics', 'Analytics and reporting endpoints')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(envConfig.SWAGGER_PATH, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
    });
  }

  // Graceful shutdown
  app.enableShutdownHooks();

  // Start server
  const port = envConfig.PORT || 3000;
  await app.listen(port);

  Logger.log(
    `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`,
    'Bootstrap'
  );

  if (envConfig.SWAGGER_ENABLED) {
    Logger.log(
      `📚 Swagger documentation available at: http://localhost:${port}/${envConfig.SWAGGER_PATH}`,
      'Bootstrap'
    );
  }

  Logger.log(`🔧 Environment: ${envConfig.NODE_ENV}`, 'Bootstrap');
  Logger.log(
    `🔒 Authentication: JWT-based with ${envConfig.JWT_EXPIRES_IN} expiry`,
    'Bootstrap'
  );
  Logger.log(
    `🚦 Rate limiting: ${envConfig.THROTTLE_LIMIT} requests per ${envConfig.THROTTLE_TTL} seconds`,
    'Bootstrap'
  );
}

bootstrap().catch((error) => {
  Logger.error('Failed to start application', error, 'Bootstrap');
  process.exit(1);
});