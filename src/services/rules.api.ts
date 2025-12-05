import http from './http';
import type { PageResult } from '../types/api';
import type {
  AgentRulePayload,
  AgentRuleRecord,
  RakeRule,
  RakeRuleFormModel,
  RakeRuleQuery,
} from '../types/rules';

export const fetchRakeRules = (query: RakeRuleQuery) =>
  http.get<PageResult<RakeRule>>('/admin/rake_rules', { params: query });

export const fetchRakeRuleDetail = (id: number) =>
  http.get<RakeRule>(`/admin/rake_rules/${id}`);

export const createRakeRule = (payload: RakeRuleFormModel) =>
  http.post('/admin/rake_rules', payload);

export const updateRakeRule = (id: number, payload: RakeRuleFormModel) =>
  http.put(`/admin/rake_rules/${id}`, payload);

export const toggleRakeRule = (id: number, status: 'enabled' | 'disabled') =>
  http.put(`/admin/rake_rules/${id}/status`, { status });

export const fetchAgentRules = (params?: { page?: number; size?: number }) =>
  http.get<PageResult<AgentRuleRecord>>('/admin/agent_rules', { params });

export const createAgentRule = (payload: AgentRulePayload) =>
  http.post<{ id: number }>('/admin/agent_rules', payload);

export const updateAgentRule = (id: number, payload: AgentRulePayload) =>
  http.put(`/admin/agent_rules/${id}`, payload);

