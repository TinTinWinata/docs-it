import {
  ApiResponse,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
  Document,
  DashboardData,
  PaginatedResponse,
  DocumentFilters,
  CreateDocumentRequest,
  UpdateDocumentRequest,
  UsageAnalytics
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

class ApiService {
  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('accessToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  private async handleApiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    try {
      const response = await this.request<T>(endpoint, options);
      if (!response.success) {
        throw new Error(response.message || 'API request failed');
      }
      return response.data as T;
    } catch (error) {
      // Handle token expiration
      if (error instanceof Error && error.message.includes('401')) {
        // Try to refresh token
        try {
          await this.refreshToken();
          // Retry the original request
          const retryResponse = await this.request<T>(endpoint, options);
          if (!retryResponse.success) {
            throw new Error(retryResponse.message || 'API request failed');
          }
          return retryResponse.data as T;
        } catch (refreshError) {
          // If refresh fails, clear tokens and redirect to login
          this.logout();
          throw new Error('Session expired. Please login again.');
        }
      }
      throw error;
    }
  }

  // Authentication
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return this.handleApiCall<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    return this.handleApiCall<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<void> {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.warn('Logout request failed:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }

  async refreshToken(): Promise<{ accessToken: string; refreshToken?: string }> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.request<{ accessToken: string; refreshToken?: string }>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.success) {
      throw new Error(response.message || 'Token refresh failed');
    }

    const { accessToken, refreshToken: newRefreshToken } = response.data!;
    localStorage.setItem('accessToken', accessToken);
    if (newRefreshToken) {
      localStorage.setItem('refreshToken', newRefreshToken);
    }

    return response.data!;
  }

  // User Management
  async getCurrentUser(): Promise<User> {
    return this.handleApiCall<User>('/users/me');
  }

  async updateUserProfile(profileData: { firstName?: string; lastName?: string; avatar?: string }): Promise<User> {
    return this.handleApiCall<User>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async updateSettings(settings: any): Promise<any> {
    return this.handleApiCall<any>('/users/me/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return this.handleApiCall<void>('/users/me/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Dashboard
  async getDashboard(): Promise<DashboardData> {
    return this.handleApiCall<DashboardData>('/users/me/dashboard');
  }

  // Documents
  async getDocuments(
    page: number = 1,
    limit: number = 10,
    filters: DocumentFilters = {}
  ): Promise<PaginatedResponse<Document>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(filters.search && { search: filters.search }),
      ...(filters.status && { status: filters.status }),
      ...(filters.sortBy && { sortBy: filters.sortBy }),
      ...(filters.sortOrder && { sortOrder: filters.sortOrder }),
    });

    return this.handleApiCall<PaginatedResponse<Document>>(`/users/me/documents?${params}`);
  }

  async getDocument(id: string): Promise<Document> {
    return this.handleApiCall<Document>(`/documents/${id}`);
  }

  async createDocument(documentData: CreateDocumentRequest): Promise<Document> {
    return this.handleApiCall<Document>('/documents', {
      method: 'POST',
      body: JSON.stringify(documentData),
    });
  }

  async updateDocument(id: string, updates: UpdateDocumentRequest): Promise<Document> {
    return this.handleApiCall<Document>(`/documents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteDocument(id: string): Promise<void> {
    return this.handleApiCall<void>(`/documents/${id}`, {
      method: 'DELETE',
    });
  }

  // Analytics
  async getUsageAnalytics(): Promise<UsageAnalytics> {
    return this.handleApiCall<UsageAnalytics>('/users/me/analytics/usage');
  }

  // Folders
  async getFolders(): Promise<ApiResponse<Folder[]>> {
    return this.handleApiCall<ApiResponse<Folder[]>>('/folders');
  }

  async createFolder(folderData: CreateFolderRequest): Promise<Folder> {
    return this.handleApiCall<Folder>('/folders', {
      method: 'POST',
      body: JSON.stringify(folderData),
    });
  }

  async updateFolder(folderId: string, updates: Partial<Folder>): Promise<Folder> {
    return this.handleApiCall<Folder>(`/folders/${folderId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteFolder(folderId: string): Promise<void> {
    return this.handleApiCall<void>(`/folders/${folderId}`, {
      method: 'DELETE',
    });
  }

  // Tags
  async getTags(): Promise<ApiResponse<Tag[]>> {
    return this.handleApiCall<ApiResponse<Tag[]>>('/tags');
  }

  async createTag(tagData: CreateTagRequest): Promise<Tag> {
    return this.handleApiCall<Tag>('/tags', {
      method: 'POST',
      body: JSON.stringify(tagData),
    });
  }

  async updateTag(tagId: string, updates: Partial<Tag>): Promise<Tag> {
    return this.handleApiCall<Tag>(`/tags/${tagId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteTag(tagId: string): Promise<void> {
    return this.handleApiCall<void>(`/tags/${tagId}`, {
      method: 'DELETE',
    });
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken');
  }

  getUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  setUser(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  clearUser(): void {
    localStorage.removeItem('user');
  }
}

export const apiService = new ApiService();