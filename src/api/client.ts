import axios from 'axios';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { AuthResponse, LoginPayload, RegisterPayload } from '../types';

// Use relative path for development (Vite proxy), full URL for production
const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();
const API_BASE_URL = import.meta.env.DEV
  ? ''
  : rawApiBaseUrl && /^https?:\/\//i.test(rawApiBaseUrl)
    ? rawApiBaseUrl.replace(/\/+$/, '')
    : 'http://localhost:8080';

if (typeof window !== 'undefined') {
  console.info('[api] resolved base URL:', API_BASE_URL);
}

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: false, // Don't send cookies; rely on JWT
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor - add token to headers (except for public auth routes)
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Skip Authorization header for public auth endpoints
    const publicRoutes = ['/api/auth/login', '/api/auth/register', '/api/auth/logout'];
    const isPublicRoute = publicRoutes.some(route => config.url?.includes(route));
    
    if (!isPublicRoute) {
      // Support `token` key per project conventions, fallback to older `authToken`
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Log request for debugging
    if (typeof window !== 'undefined') {
      console.debug('[api.request]', {
        method: config.method,
        url: config.url,
        hasAuth: !!config.headers.Authorization,
      });
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Log detailed error info for debugging
    if (typeof window !== 'undefined') {
      console.error('[api] error:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
      });
    }

    if (error.response?.status === 401) {
      // Token expired or invalid — clear known keys and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      // best-effort redirect to login
      try {
        window.location.href = '/login';
      } catch (e) {
        // ignore in non-browser environments
      }
    }

    // Enhance error with message from backend if available
    if (error.response?.data) {
      const data = error.response.data as any;
      if (data.message) {
        (error as any).userMessage = data.message;
      } else if (data.error) {
        (error as any).userMessage = data.error;
      }
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload: RegisterPayload): Promise<AuthResponse> => {
    return apiClient.post('/api/auth/register', payload).then((res) => res.data);
  },

  login: (payload: LoginPayload): Promise<AuthResponse> => {
    return apiClient.post('/api/auth/login', payload).then((res) => res.data);
  },

  logout: (): Promise<void> => {
    return apiClient.post('/api/auth/logout').then(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
    });
  },

  me: (): Promise<{ email: string; fullName: string; roles: string[] }> => {
    return apiClient.get('/api/auth/me').then((res) => res.data);
  },
};

export const buyerAPI = {
  getDashboard: () => {
    return apiClient.get('/api/buyer/dashboard').then((res) => res.data);
  },
};

export const supplierAPI = {
  getDashboard: () => {
    return apiClient.get('/api/supplier/dashboard').then((res) => res.data);
  },
};

export default apiClient;
