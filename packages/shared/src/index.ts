// Shared types and utilities for docs-it

// API Response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

// Document types
export interface Document {
  id: string;
  title: string;
  content: string;
  screenshots: Screenshot[];
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Screenshot types
export interface Screenshot {
  id: string;
  url: string;
  filename: string;
  metadata: ScreenshotMetadata;
}

export interface ScreenshotMetadata {
  width: number;
  height: number;
  timestamp: Date;
  url?: string;
}

// Error handling
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, AppError);
  }
}

// Utility functions
export const createApiResponse = <T>(data: T, message?: string): ApiResponse<T> => ({
  success: true,
  data,
  message,
});

export const createApiError = (error: string): ApiResponse => ({
  success: false,
  error,
});