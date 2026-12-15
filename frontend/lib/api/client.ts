import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api/v1';

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: unknown;
}

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // ms

// Sleep function for retry delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class ApiClient {
  private client: AxiosInstance;
  private abortControllers: Map<string, AbortController> = new Map();

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 90000,
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor with retry logic
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: number; _retryCount?: number };

        // Handle 401 unauthorized immediately
        if (error.response?.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_token');
            // Avoid redirect loops if already on login page
            if (!window.location.pathname.includes('/login')) {
              window.location.href = '/login';
            }
          }
          return Promise.reject(this.formatError(error));
        }

        // Don't retry if it's a 4xx error (except 429 rate limit)
        if (error.response?.status && error.response.status >= 400 && error.response.status < 500 && error.response.status !== 429) {
          return Promise.reject(this.formatError(error));
        }

        // Retry logic
        if (!originalRequest._retry) {
          originalRequest._retry = 1;
          originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;

          if (originalRequest._retryCount <= MAX_RETRIES) {
            // Exponential backoff
            const delay = RETRY_DELAY * Math.pow(2, originalRequest._retryCount - 1);
            await sleep(delay);

            return this.client(originalRequest);
          }
        }

        return Promise.reject(this.formatError(error));
      }
    );
  }

  private formatError(error: AxiosError): ApiError {
    if (error.name === 'CanceledError' || error.message.includes('cancelled')) {
      return {
        message: 'Request was cancelled',
        code: 'CANCELLED'
      };
    }

    if (error.response) {
      return {
        message: (error.response.data as { detail?: string } | undefined)?.detail || 'An error occurred',
        status: error.response.status,
        code: error.code,
        details: error.response.data
      };
    }

    if (error.request) {
      return {
        message: 'No response received from server',
        code: 'NO_RESPONSE'
      };
    }

    return {
      message: error.message || 'An unknown error occurred',
      code: error.code
    };
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async get<T>(url: string, params?: Record<string, unknown>, options?: { cancelId?: string }): Promise<T> {
    const requestId = options?.cancelId || this.generateRequestId();
    const abortController = new AbortController();
    this.abortControllers.set(requestId, abortController);

    try {
      const response = await this.client.get<T>(url, {
        params,
        signal: abortController.signal
      });
      return response.data;
    } finally {
      this.abortControllers.delete(requestId);
    }
  }

  async getBlob(url: string, params?: Record<string, unknown>, options?: { cancelId?: string }): Promise<Blob> {
    const requestId = options?.cancelId || this.generateRequestId();
    const abortController = new AbortController();
    this.abortControllers.set(requestId, abortController);

    try {
      const response = await this.client.get(url, {
        params,
        responseType: 'blob',
        signal: abortController.signal
      });
      return response.data;
    } finally {
      this.abortControllers.delete(requestId);
    }
  }

  async post<T>(url: string, data?: unknown, options?: { cancelId?: string }): Promise<T> {
    const requestId = options?.cancelId || this.generateRequestId();
    const abortController = new AbortController();
    this.abortControllers.set(requestId, abortController);

    try {
      const response = await this.client.post<T>(url, data, {
        signal: abortController.signal
      });
      return response.data;
    } finally {
      this.abortControllers.delete(requestId);
    }
  }

  async put<T>(url: string, data?: unknown, options?: { cancelId?: string }): Promise<T> {
    const requestId = options?.cancelId || this.generateRequestId();
    const abortController = new AbortController();
    this.abortControllers.set(requestId, abortController);

    try {
      const response = await this.client.put<T>(url, data, {
        signal: abortController.signal
      });
      return response.data;
    } finally {
      this.abortControllers.delete(requestId);
    }
  }

  async delete<T>(url: string, options?: { cancelId?: string }): Promise<T> {
    const requestId = options?.cancelId || this.generateRequestId();
    const abortController = new AbortController();
    this.abortControllers.set(requestId, abortController);

    try {
      const response = await this.client.delete<T>(url, {
        signal: abortController.signal
      });
      return response.data;
    } finally {
      this.abortControllers.delete(requestId);
    }
  }

  async patch<T>(url: string, data?: unknown, options?: { cancelId?: string }): Promise<T> {
    const requestId = options?.cancelId || this.generateRequestId();
    const abortController = new AbortController();
    this.abortControllers.set(requestId, abortController);

    try {
      const response = await this.client.patch<T>(url, data, {
        signal: abortController.signal
      });
      return response.data;
    } finally {
      this.abortControllers.delete(requestId);
    }
  }

  cancelRequest(cancelId: string): void {
    const abortController = this.abortControllers.get(cancelId);
    if (abortController) {
      abortController.abort('Request cancelled by user');
      this.abortControllers.delete(cancelId);
    }
  }

  cancelAllRequests(): void {
    this.abortControllers.forEach((abortController) => {
      abortController.abort('Cancelling all requests');
    });
    this.abortControllers.clear();
  }
}

export const api = new ApiClient();
export { BASE_URL };
