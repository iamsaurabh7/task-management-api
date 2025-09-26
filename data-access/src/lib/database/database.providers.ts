import { MongooseModuleAsyncOptions } from '@nestjs/mongoose';
import { envConfig } from '../config/env.config';

export const databaseProviders: MongooseModuleAsyncOptions = {
  useFactory: async () => {
    const isCosmosDB = envConfig.DATABASE_URL.includes('cosmos.azure.com');
    
    return {
      uri: envConfig.DATABASE_URL,
      connectionFactory: (connection) => {
        connection.on('connected', () => {
          console.log(`Database connected successfully to ${isCosmosDB ? 'Azure Cosmos DB' : 'MongoDB'}`);
        });
        
        connection.on('error', (error) => {
          console.error('Database connection error:', error);
        });
        
        connection.on('disconnected', () => {
          console.log('Database disconnected');
        });
        
        return connection;
      },
      retryAttempts: 3,
      retryDelay: 1000,
    };
  },
};