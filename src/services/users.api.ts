import http from './http';
import type { PageResult } from '../types/api';
import type {
  User,
  UserAdjustPointsPayload,
  UserDetail,
  UserQuery,
  UserStatus,
  UserWallet,
  UserWalletSetPayload,
} from '../types/users';

export const fetchUsers = (query: UserQuery) =>
  http.get<PageResult<User>>('/admin/users', { params: query });

export const fetchUserDetail = (id: number) =>
  http.get<{ user: UserDetail }>(`/admin/users/${id}`);

export const toggleUserBan = (id: number, status: UserStatus, reason: string) =>
  http.put(`/admin/users/${id}/ban`, { status, reason });

export const banUser = (id: number, reason: string) =>
  toggleUserBan(id, 'banned', reason);

export const unbanUser = (id: number, reason: string) =>
  toggleUserBan(id, 'normal', reason);

export const adjustUserPoints = (id: number, payload: UserAdjustPointsPayload) =>
  http.post(`/admin/users/${id}/adjust_points`, payload);

export const setUserWallet = (id: number, payload: UserWalletSetPayload) =>
  http.put<{ wallet: UserWallet }>(`/admin/users/${id}/wallet`, payload);

