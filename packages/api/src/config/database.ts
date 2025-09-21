import mongoose from 'mongoose';
import { AppConfig } from '../types';
import { createLogger } from 'winston';

const logger = createLogger({
  level: 'info',
  format: {
    transform: (info) => {
      info.level = info.level.toUpperCase();
      return info;
    },
  },
  transports: [new (require('winston').transports.Console)()]
});

export class DatabaseConfig {
  private static instance: DatabaseConfig;
  private isConnected: boolean = false;

  private constructor() {}

  public static getInstance(): DatabaseConfig {
    if (!DatabaseConfig.instance) {
      DatabaseConfig.instance = new DatabaseConfig();
    }
    return DatabaseConfig.instance;
  }

  async connect(config: AppConfig['database']): Promise<void> {
    if (this.isConnected) {
      logger.info('Database already connected');
      return;
    }

    try {
      const options = {
        ...config.options,
        serverSelectionTimeoutMS: config.options.serverSelectionTimeoutMS,
        socketTimeoutMS: config.options.socketTimeoutMS,
        maxPoolSize: config.options.maxPoolSize,
        bufferMaxEntries: config.options.bufferMaxEntries,
        bufferCommands: config.options.bufferCommands,
      };

      await mongoose.connect(config.uri, options);
      this.isConnected = true;
      logger.info('✅ MongoDB connected successfully');

      // Handle connection events
      mongoose.connection.on('connected', () => {
        logger.info('✅ MongoDB connection established');
      });

      mongoose.connection.on('error', (error) => {
        logger.error('❌ MongoDB connection error:', error);
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('⚠️  MongoDB disconnected');
        this.isConnected = false;
      });

      // Handle application termination
      process.on('SIGINT', async () => {
        await this.disconnect();
        process.exit(0);
      });

      process.on('SIGTERM', async () => {
        await this.disconnect();
        process.exit(0);
      });

    } catch (error) {
      logger.error('❌ MongoDB connection failed:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      logger.info('✅ MongoDB disconnected successfully');
    } catch (error) {
      logger.error('❌ MongoDB disconnection failed:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      if (mongoose.connection.readyState === 1) {
        await mongoose.connection.db.admin().ping();
        return true;
      }
      return false;
    } catch (error) {
      logger.error('❌ MongoDB health check failed:', error);
      return false;
    }
  }

  getConnectionState(): string {
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    return states[mongoose.connection.readyState as keyof typeof states] || 'unknown';
  }
}