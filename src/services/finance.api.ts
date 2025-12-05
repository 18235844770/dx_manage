import http from './http';
import type {
  AgentProfitItem,
  AgentTopItem,
  RakeReportItem,
  RechargeReportItem,
} from '../types/finance';

export const fetchRechargeReport = (params: { granularity: 'day' | 'week' | 'month'; from?: string; to?: string }) =>
  http.get<RechargeReportItem[]>('/admin/reports/recharge', { params });

export const fetchRakeReport = (params: { sceneId?: number; from?: string; to?: string }) =>
  http.get<RakeReportItem[]>('/admin/reports/rake', { params });

export const fetchAgentProfitReport = (params: { from?: string; to?: string }) =>
  http.get<{ levels: AgentProfitItem[]; topAgents: AgentTopItem[] }>(
    '/admin/reports/agent_profit',
    { params }
  );

