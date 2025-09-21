import { API_BASE_URL, API_TIMEOUT, ERROR_TYPES } from './constants.js';
import { storage } from './storage.js';

class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.timeout = API_TIMEOUT;
  }

  async request(endpoint, options = {}) {
    const {
      method = 'GET',
      headers = {},
      body = null,
      params = null,
      timeout = this.timeout
    } = options;

    try {
      // Build URL
      let url = `${this.baseURL}${endpoint}`;
      if (params) {
        const searchParams = new URLSearchParams();
        Object.keys(params).forEach(key => {
          if (params[key] !== null && params[key] !== undefined) {
            searchParams.append(key, params[key]);
          }
        });
        if (searchParams.toString()) {
          url += `?${searchParams.toString()}`;
        }
      }

      // Get auth headers
      const authHeaders = await storage.getAuthHeaders();

      // Build request options
      const fetchOptions = {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
          ...headers
        },
        signal: AbortSignal.timeout(timeout)
      };

      if (body && method !== 'GET') {
        fetchOptions.body = JSON.stringify(body);
      }

      // Make request
      const response = await fetch(url, fetchOptions);

      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw this.createError(response.status, errorData.message || 'HTTP error');
      }

      // Parse response
      const data = await response.json();

      // Handle API-level errors
      if (!data.success) {
        throw this.createError(400, data.message || 'API error');
      }

      return data;
    } catch (error) {
      // Handle network errors
      if (error.name === 'AbortError') {
        throw this.createError(408, 'Request timeout');
      }

      if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        throw this.createError(0, 'Network error');
      }

      // Re-throw custom errors
      if (error.code) {
        throw error;
      }

      // Generic error
      throw this.createError(0, error.message || 'Unknown error');
    }
  }

  createError(code, message) {
    const error = new Error(message);
    error.code = code;

    // Map error codes to types
    if (code === 401) {
      error.type = ERROR_TYPES.AUTH_REQUIRED;
    } else if (code === 403) {
      error.type = ERROR_TYPES.PERMISSION_DENIED;
    } else if (code === 429) {
      error.type = ERROR_TYPES.QUOTA_EXCEEDED;
    } else if (code === 400) {
      error.type = ERROR_TYPES.VALIDATION_ERROR;
    } else if (code === 0 || message.includes('Network')) {
      error.type = ERROR_TYPES.NETWORK_ERROR;
    } else {
      error.type = ERROR_TYPES.UNKNOWN_ERROR;
    }

    return error;
  }

  // Authentication endpoints
  async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: credentials
    });
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: userData
    });
  }

  async refreshToken(refreshToken) {
    return this.request('/auth/refresh', {
      method: 'POST',
      body: { refreshToken }
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST'
    });
  }

  // User endpoints
  async getCurrentUser() {
    return this.request('/users/me');
  }

  async updateUserProfile(updates) {
    return this.request('/users/me', {
      method: 'PUT',
      body: updates
    });
  }

  async getUserSubscription() {
    return this.request('/users/me/subscription');
  }

  async getUserUsage() {
    return this.request('/users/me/usage');
  }

  // Document endpoints
  async getDocuments(params = {}) {
    return this.request('/documents', { params });
  }

  async getDocument(id) {
    return this.request(`/documents/${id}`);
  }

  async createDocument(documentData) {
    return this.request('/documents', {
      method: 'POST',
      body: documentData
    });
  }

  async updateDocument(id, updates) {
    return this.request(`/documents/${id}`, {
      method: 'PUT',
      body: updates
    });
  }

  async deleteDocument(id) {
    return this.request(`/documents/${id}`, {
      method: 'DELETE'
    });
  }

  async searchDocuments(query, params = {}) {
    return this.request('/documents/search', {
      params: { q: query, ...params }
    });
  }

  // Screenshot endpoints
  async uploadScreenshot(screenshotData) {
    return this.request('/screenshots', {
      method: 'POST',
      body: screenshotData
    });
  }

  // Recording endpoints
  async startRecording(recordingData) {
    return this.request('/recordings/start', {
      method: 'POST',
      body: recordingData
    });
  }

  async stopRecording(recordingId, recordingData) {
    return this.request(`/recordings/${recordingId}/stop`, {
      method: 'POST',
      body: recordingData
    });
  }

  async addRecordingStep(recordingId, stepData) {
    return this.request(`/recordings/${recordingId}/steps`, {
      method: 'POST',
      body: stepData
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }

  // Convenience methods
  async get(endpoint, params = {}) {
    return this.request(endpoint, { method: 'GET', params });
  }

  async post(endpoint, body = {}) {
    return this.request(endpoint, { method: 'POST', body });
  }

  async put(endpoint, body = {}) {
    return this.request(endpoint, { method: 'PUT', body });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Batch requests
  async batch(requests) {
    const results = await Promise.allSettled(
      requests.map(req => this.request(req.endpoint, req.options))
    );

    return results.map((result, index) => ({
      request: requests[index],
      success: result.status === 'fulfilled',
      data: result.status === 'fulfilled' ? result.value : null,
      error: result.status === 'rejected' ? result.reason : null
    }));
  }

  // Retry logic
  async retryRequest(endpoint, options = {}, maxRetries = 3) {
    let lastError;

    for (let i = 0; i < maxRetries; i++) {
      try {
        const result = await this.request(endpoint, options);
        return result;
      } catch (error) {
        lastError = error;

        // Don't retry on auth errors or validation errors
        if (error.type === ERROR_TYPES.AUTH_REQUIRED ||
            error.type === ERROR_TYPES.VALIDATION_ERROR ||
            error.type === ERROR_TYPES.PERMISSION_DENIED) {
          throw error;
        }

        // Wait before retrying (exponential backoff)
        if (i < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
      }
    }

    throw lastError;
  }

  // Request queue for offline scenarios
  async queueRequest(endpoint, options = {}) {
    const queuedRequests = await storage.get('queued_requests') || [];
    queuedRequests.push({ endpoint, options, timestamp: Date.now() });
    await storage.set('queued_requests', queuedRequests);
  }

  async processQueue() {
    const queuedRequests = await storage.get('queued_requests') || [];
    const results = [];

    for (const request of queuedRequests) {
      try {
        const result = await this.request(request.endpoint, request.options);
        results.push({ ...request, success: true, result });
      } catch (error) {
        results.push({ ...request, success: false, error: error.message });
      }
    }

    // Clear processed requests
    await storage.set('queued_requests', []);

    return results;
  }
}

export const api = new ApiClient();
export default ApiClient;