import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  retryCount?: number;
  enabled?: boolean;
}

export function useApi<T>(
  apiCall: () => Promise<T>,
  options: UseApiOptions<T> = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const { onSuccess, onError, retryCount = 0, enabled = true } = options;

  const fetchData = async (retryAttempt = 0) => {
    if (!enabled) return;

    setLoading(true);
    setError(null);

    try {
      const result = await apiCall();
      setData(result);
      onSuccess?.(result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('An error occurred');
      setError(error);
      onError?.(error);

      // Retry logic
      if (retryAttempt < retryCount) {
        setTimeout(() => {
          fetchData(retryAttempt + 1);
        }, 1000 * Math.pow(2, retryAttempt)); // Exponential backoff
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [enabled]);

  const refetch = () => {
    fetchData();
  };

  return {
    data,
    loading,
    error,
    refetch,
  };
}

// Hook for dashboard data
export function useDashboard() {
  return useApi(() => apiService.getDashboard(), {
    enabled: apiService.isAuthenticated(),
  });
}

// Hook for documents
export function useDocuments(
  page: number = 1,
  limit: number = 10,
  filters: any = {}
) {
  return useApi(
    () => apiService.getDocuments(page, limit, filters),
    {
      enabled: apiService.isAuthenticated(),
    }
  );
}

// Hook for user data
export function useUser() {
  return useApi(() => apiService.getCurrentUser(), {
    enabled: apiService.isAuthenticated(),
  });
}

// Hook for analytics
export function useAnalytics() {
  return useApi(() => apiService.getUsageAnalytics(), {
    enabled: apiService.isAuthenticated(),
  });
}

// Hook for folders
export function useFolders() {
  return useApi(() => apiService.getFolders(), {
    enabled: apiService.isAuthenticated(),
  });
}

// Hook for tags
export function useTags() {
  return useApi(() => apiService.getTags(), {
    enabled: apiService.isAuthenticated(),
  });
}