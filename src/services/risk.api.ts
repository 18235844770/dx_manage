import http from './http';
import type { PageResult } from '../types/api';
import type { RiskAlert, RiskConfig } from '../types/risk';

export const fetchRiskAlerts = (params: { status?: 'pending' | 'resolved'; page?: number; size?: number }) =>
  http.get<PageResult<RiskAlert>>('/admin/risk/alerts', { params });

export const resolveRiskAlert = (id: number, reason: string) =>
  http.put(`/admin/risk/alerts/${id}/resolve`, { reason });

export const fetchRiskConfig = () => http.get<RiskConfig>('/admin/risk/config');

export const updateRiskConfig = (payload: RiskConfig) =>
  http.put('/admin/risk/config', payload);

