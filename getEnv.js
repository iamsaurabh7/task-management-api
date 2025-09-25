/**
 * Environment Configuration Manager
 * This file centralizes all environment variables for the application
 * Use this instead of directly accessing process.env
 */

const getEnv = () => {
  return {
    // Application Configuration
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT, 10) || 3000,
    API_PREFIX: process.env.API_PREFIX || 'api',
    API_VERSION: process.env.API_VERSION || 'v1',
    
    // Database Configuration
    DATABASE_URL: process.env.DATABASE_URL || 'mongodb://localhost:27017/task-management',
    
    // Azure Cosmos DB Configuration
    COSMOS_DB_ENDPOINT: process.env.COSMOS_DB_ENDPOINT || 'https://localhost:8081',
    COSMOS_DB_KEY: process.env.COSMOS_DB_KEY || 'C2y6yDjf5/R+ob0N8A7Cgv30VRDJIWEHLM+4QDU5DE2nQ9nDuVTqobD4b8mGGyPMbIZnqyMsEcaGQy67XIw/Jw==', // Default emulator key
    COSMOS_DB_DATABASE: process.env.COSMOS_DB_DATABASE || 'task-management',
    COSMOS_DB_CONTAINER: process.env.COSMOS_DB_CONTAINER || 'tasks',
    
    // Authentication Configuration
    JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '3600s',
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'your-refresh-token-secret',
    JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS, 10) || 10,
    
    // Redis Configuration (for Bull Queue and Caching)
    REDIS_HOST: process.env.REDIS_HOST || 'localhost',
    REDIS_PORT: parseInt(process.env.REDIS_PORT, 10) || 6379,
    REDIS_PASSWORD: process.env.REDIS_PASSWORD || '',
    REDIS_DB: parseInt(process.env.REDIS_DB, 10) || 0,
    
    // Rate Limiting Configuration
    THROTTLE_TTL: parseInt(process.env.THROTTLE_TTL, 10) || 60,
    THROTTLE_LIMIT: parseInt(process.env.THROTTLE_LIMIT, 10) || 100,
    
    // Email Configuration (for task reminders)
    SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
    SMTP_PORT: parseInt(process.env.SMTP_PORT, 10) || 587,
    SMTP_SECURE: process.env.SMTP_SECURE === 'true',
    SMTP_USER: process.env.SMTP_USER || '',
    SMTP_PASS: process.env.SMTP_PASS || '',
    SMTP_FROM: process.env.SMTP_FROM || 'noreply@taskmanagement.com',
    
    // Logging Configuration
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
    LOG_FORMAT: process.env.LOG_FORMAT || 'json',
    
    // CORS Configuration
    CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
    CORS_CREDENTIALS: process.env.CORS_CREDENTIALS === 'true',
    
    // Swagger Configuration
    SWAGGER_ENABLED: process.env.SWAGGER_ENABLED !== 'false',
    SWAGGER_PATH: process.env.SWAGGER_PATH || 'api-docs',
    SWAGGER_TITLE: process.env.SWAGGER_TITLE || 'Task Management API',
    SWAGGER_DESCRIPTION: process.env.SWAGGER_DESCRIPTION || 'Multi-user Task Management API with authentication and analytics',
    SWAGGER_VERSION: process.env.SWAGGER_VERSION || '1.0',
    
    // Security Configuration
    HELMET_ENABLED: process.env.HELMET_ENABLED !== 'false',
    COMPRESSION_ENABLED: process.env.COMPRESSION_ENABLED !== 'false',
    
    // Testing Configuration
    TEST_DATABASE_URL: process.env.TEST_DATABASE_URL || 'mongodb://localhost:27017/task-management-test',
    
    // Feature Flags
    ENABLE_TASK_REMINDERS: process.env.ENABLE_TASK_REMINDERS === 'true',
    ENABLE_ANALYTICS: process.env.ENABLE_ANALYTICS !== 'false',
    ENABLE_RATE_LIMITING: process.env.ENABLE_RATE_LIMITING !== 'false',
    
    // Monitoring Configuration
    SENTRY_DSN: process.env.SENTRY_DSN || '',
    MONITORING_ENABLED: process.env.MONITORING_ENABLED === 'true',
  };
};

// Validate required environment variables
const validateEnv = () => {
  const env = getEnv();
  const required = [];
  
  // In production, these are required
  if (env.NODE_ENV === 'production') {
    required.push(
      'DATABASE_URL',
      'JWT_SECRET',
      'JWT_REFRESH_SECRET'
    );
    
    const missing = required.filter(key => !env[key]);
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }
  
  return env;
};

// Export both for different use cases
module.exports = {
  getEnv,
  validateEnv,
  env: getEnv() // For direct access
};