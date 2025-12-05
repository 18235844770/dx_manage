import http from './http';
import type { LoginPayload, LoginResult } from '../types/auth';

export const login = (payload: LoginPayload) => {
  return http.post<LoginResult>('/admin/auth/login', payload);
};

