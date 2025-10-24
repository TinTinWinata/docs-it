import mongoose from 'mongoose';
import { AppConfig } from '../types';

const logger = {
  info: (message: string, ...args: any[]) => {
    console.log(`INFO: ${message}`, ...args);
  },
  error: (message: string, ...args: any[]) => {
    console.error(`ERROR: ${message}`, ...args);
  },
  warn: (message: string, ...args: any[]) => {
    console.warn(`WARN: ${message}`, ...args);
  }
};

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
        serverSelectionTimeoutMS: config.options.serverSelectionTimeoutMS,
        socketTimeoutMS: config.options.socketTimeoutMS,
        maxPoolSize: config.options.maxPoolSize,
        bufferCommands: config.options.bufferCommands,
        connectTimeoutMS: 10000, // 10 second connection timeout
        maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
      };

      logger.info('Connecting to MongoDB...');
      await mongoose.connect(config.uri, options);
      this.isConnected = true;
      logger.info('MongoDB connected successfully');

      // Handle connection events
      mongoose.connection.on('connected', () => {
        logger.info('MongoDB connection established');
      });

      mongoose.connection.on('error', (error) => {
        logger.error('MongoDB connection error:', error);
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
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
      logger.error('MongoDB connection failed:', error);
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
      logger.info('MongoDB disconnected successfully');
    } catch (error) {
      logger.error('MongoDB disconnection failed:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const readyState = mongoose.connection.readyState;
      const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
      };

      logger.info(`Health check - Connection state: ${states[readyState as keyof typeof states] || 'unknown'}`);

      if (readyState === 1) {
        // Add timeout to prevent hanging
        const pingPromise = mongoose.connection.db.admin().ping();
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Health check timeout')), 5000)
        );

        await Promise.race([pingPromise, timeoutPromise]);
        logger.info('MongoDB ping successful');
        return true;
      } else if (readyState === 2) {
        logger.warn('MongoDB still connecting, health check will retry');
        return false;
      } else {
        logger.error(`MongoDB not connected - State: ${states[readyState as keyof typeof states] || 'unknown'}`);
        return false;
      }
    } catch (error) {
      logger.error('MongoDB health check failed:', error);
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