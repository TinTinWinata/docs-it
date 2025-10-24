// Authentication Types
export interface User {
  id: string;
  email: string;
  profile: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  subscription: {
    plan: 'free' | 'pro';
    status: 'active' | 'cancelled' | 'expired';
    billingCycle?: 'monthly' | 'annual';
    currentPeriodStart?: Date;
    currentPeriodEnd?: Date;
  };
  usage: {
    documentsCreated: number;
    currentPeriodUsage: number;
    lastResetDate: Date;
  };
  settings: {
    notifications: boolean;
    emailPreferences: {
      newsletter: boolean;
      updates: boolean;
      marketing: boolean;
    };
  };
  isVerified: boolean;
  createdAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  profile?: {
    firstName?: string;
    lastName?: string;
  };
  plan?: 'free' | 'pro';
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Document Types
export interface Document {
  id: string;
  title: string;
  status: 'draft' | 'processing' | 'ready' | 'failed';
  steps: DocumentStep[];
  screenshots: Screenshot[];
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentStep {
  id: string;
  sequence: number;
  action: string;
  elementSelector?: string;
  description: string;
  timestamp: Date;
  screenshotId?: string;
}

export interface Screenshot {
  id: string;
  s3Key: string;
  url?: string;
  width: number;
  height: number;
  filename: string;
  mimeType: string;
  size: number;
}

export interface CreateDocumentRequest {
  title: string;
}

export interface UpdateDocumentRequest {
  title?: string;
  status?: 'draft' | 'processing' | 'ready' | 'failed';
  tagIds?: string[];
  folderId?: string;
}

// Dashboard Types
export interface DashboardData {
  totalDocuments: number;
  recentDocuments: Document[];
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

export interface DocumentFilters {
  status?: Document['status'];
  dateRange?: {
    start: Date;
    end: Date;
  };
  search?: string;
  sortBy?: 'createdAt' | 'title' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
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

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: Date;
}

// UI/Component Types
export interface ViewMode {
  type: 'grid' | 'list';
  density: 'compact' | 'normal' | 'spacious';
}

export interface DocumentCardProps {
  document: Document;
  viewMode: ViewMode;
  onSelect: (document: Document) => void;
  onEdit: (document: Document) => void;
  onDelete: (document: Document) => void;
  onExport: (document: Document) => void;
}

export interface SearchFiltersProps {
  filters: DocumentFilters;
  onFiltersChange: (filters: DocumentFilters) => void;
  totalResults: number;
}

// Analytics Types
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

export interface SubscriptionAnalytics {
  currentPlan: string;
  usagePercentage: number;
  nextBillingDate?: Date;
  featuresUsed: string[];
}

// Folder Types
export interface Folder {
  id: string;
  name: string;
  parentId?: string;
  createdAt: Date;
  updatedAt: Date;
  documentCount?: number;
}

export interface CreateFolderRequest {
  name: string;
  parentId?: string;
}

// Tag Types
export interface Tag {
  id: string;
  name: string;
  color?: string;
  createdAt: Date;
  updatedAt: Date;
  documentCount?: number;
}

export interface CreateTagRequest {
  name: string;
  color?: string;
}