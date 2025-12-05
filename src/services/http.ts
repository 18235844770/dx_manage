import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosError,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from 'axios';
import { useAuthStore } from '../store/auth';
import { ElMessage } from 'element-plus';
import type { ApiResponse } from '../types/api';

interface TypedAxiosInstance extends AxiosInstance {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

const http: TypedAxiosInstance = axios.create({
  baseURL: 'http://81.68.235.105:9080/api',
  // baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
}) as TypedAxiosInstance;

http.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const authStore = useAuthStore();
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse | any>) => {
    const res = response.data;
    if (isApiEnvelope(res)) {
      if (![0, 200].includes(res.code)) {
        const message = res.msg || 'Error';
        ElMessage.error(message);
        if (res.code === 401) {
          const authStore = useAuthStore();
          authStore.logout();
          location.reload();
        }
        return Promise.reject(new Error(message));
      }
      return res.data;
    }
    return res;
  },
  (error: AxiosError<ApiResponse | { message?: string }>) => {
    const responseData = error.response?.data as ApiResponse | { message?: string } | undefined;
    const msg =
      (isApiEnvelope(responseData) ? responseData.msg : responseData?.message) ||
      error.message ||
      'Network Error';
    ElMessage.error(msg);
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      authStore.logout();
      location.reload();
    }
    return Promise.reject(error);
  }
);

function isApiEnvelope(payload: any): payload is ApiResponse {
  return payload && typeof payload === 'object' && 'code' in payload && 'data' in payload;
}

export default http;

