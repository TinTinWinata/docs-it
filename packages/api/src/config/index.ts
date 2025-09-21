import dotenv from 'dotenv';
import { AppConfig } from '../types';

dotenv.config();

class ConfigService {
  private static instance: ConfigService;
  private config: AppConfig;

  private constructor() {
    this.config = this.loadConfig();
    this.validateConfig();
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  private loadConfig(): AppConfig {
    return {
      port: parseInt(process.env.PORT || '3000', 10),
      environment: (process.env.NODE_ENV as AppConfig['environment']) || 'development',
      database: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/docs-it',
        options: {
          maxPoolSize: parseInt(process.env.DB_MAX_POOL_SIZE || '10', 10),
          serverSelectionTimeoutMS: parseInt(process.env.DB_SERVER_SELECTION_TIMEOUT || '5000', 10),
          socketTimeoutMS: parseInt(process.env.DB_SOCKET_TIMEOUT || '45000', 10),
          bufferMaxEntries: parseInt(process.env.DB_BUFFER_MAX_ENTRIES || '0', 10),
          bufferCommands: process.env.DB_BUFFER_COMMANDS !== 'false',
        },
      },
      jwt: {
        secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
      },
      redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        password: process.env.REDIS_PASSWORD,
      },
      aws: {
        region: process.env.AWS_REGION || 'us-east-1',
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        s3: {
          bucket: process.env.AWS_S3_BUCKET || 'docs-it-bucket',
        },
      },
      stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY || '',
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
      },
      rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '900000', 10), // 15 minutes
        max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
      },
    };
  }

  private validateConfig(): void {
    const requiredEnvVars = [
      'MONGODB_URI',
      'JWT_SECRET',
      'REDIS_URL',
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY',
      'STRIPE_SECRET_KEY',
    ];

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

    if (missingVars.length > 0) {
      console.error('❌ Missing required environment variables:', missingVars.join(', '));
      if (this.config.environment === 'production') {
        throw new Error('Missing required environment variables');
      } else {
        console.warn('⚠️  Using default values for missing environment variables in development');
      }
    }
  }

  public getConfig(): AppConfig {
    return this.config;
  }

  public get(key: keyof AppConfig): any {
    return this.config[key];
  }

  public isDevelopment(): boolean {
    return this.config.environment === 'development';
  }

  public isProduction(): boolean {
    return this.config.environment === 'production';
  }

  public isStaging(): boolean {
    return this.config.environment === 'staging';
  }
}

export const configService = ConfigService.getInstance();
export const config = configService.getConfig();