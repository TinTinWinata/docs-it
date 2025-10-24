import { Request } from 'express';
import { IUser } from '../models/User';
import { IDocument } from '../models/Document';
import { ISubscription } from '../models/Subscription';
import { IJob } from '../models/Job';

export interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    subscription: IUser['subscription'];
  };
}

export interface CreateUserRequest {
  email: string;
  password: string;
  profile?: {
    firstName?: string;
    lastName?: string;
  };
  plan?: 'free' | 'pro';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateDocumentRequest {
  title: string;
}

export interface UpdateDocumentRequest {
  title?: string;
  status?: 'draft' | 'processing' | 'ready' | 'failed';
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: Date;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface UserResponse {
  id: string;
  email: string;
  subscription: IUser['subscription'];
  usage: IUser['usage'];
  createdAt: Date;
}

export interface DocumentResponse extends Omit<IDocument, 'userId'> {
  id: string;
}

export interface SubscriptionResponse extends Omit<ISubscription, 'userId'> {
  id: string;
}

export interface JobResponse extends Omit<IJob, 'userId'> {
  id: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  subscription: IUser['subscription'];
  iat: number;
  exp: number;
}

export interface RefreshTokenPayload {
  userId: string;
  tokenVersion: number;
}

export interface UpdateUserProfileRequest {
  firstName?: string;
  lastName?: string;
  avatar?: string;
}

export interface UpdateUserSettingsRequest {
  notifications?: boolean;
  emailPreferences?: {
    newsletter?: boolean;
    updates?: boolean;
    marketing?: boolean;
  };
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface DashboardData {
  totalDocuments: number;
  recentDocuments: any[];
  usageStats: {
    currentPeriodUsage: number;
    documentsCreated: number;
    lastResetDate: Date;
  };
  subscriptionInfo: {
    plan: string;
    status: string;
    currentPeriodEnd?: Date;
  };
}

export interface UsageAnalytics {
  documentsCreated: number;
  totalProcessingTime: number;
  averageProcessingTime: number;
  successRate: number;
  monthlyTrend: {
    month: string;
    documents: number;
  }[];
  featuresUsed: string[];
}

export interface AppConfig {
  port: number;
  environment: 'development' | 'staging' | 'production';
  database: {
    uri: string;
    options: {
      maxPoolSize: number;
      serverSelectionTimeoutMS: number;
      socketTimeoutMS: number;
      bufferCommands: boolean;
    };
  };
  jwt: {
    secret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  redis: {
    url: string;
    password?: string;
  };
  aws: {
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    s3: {
      bucket: string;
    };
  };
  stripe: {
    secretKey: string;
    webhookSecret: string;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
}