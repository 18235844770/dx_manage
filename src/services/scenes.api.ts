import http from './http';
import type { PageResult } from '../types/api';
import type { Scene, SceneFormModel, SceneQuery } from '../types/scenes';

const normalizeNumber = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeBoolean = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true' || value === '1';
  }
  return Boolean(value);
};

const normalizeRakeRuleId = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = normalizeNumber(value, NaN);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeStatus = (value: unknown): Scene['status'] => {
  if (typeof value === 'string') {
    const lowered = value.toLowerCase();
    if (lowered === 'enabled' || lowered === 'disabled') return lowered;
  }
  return value === 'enabled' ? 'enabled' : 'disabled';
};

const normalizeScene = (payload: any): Scene => ({
  id: normalizeNumber(payload?.id ?? payload?.ID),
  name: payload?.name ?? payload?.Name ?? '',
  seatCount: normalizeNumber(payload?.seatCount ?? payload?.SeatCount),
  minIn: normalizeNumber(payload?.minIn ?? payload?.MinIn),
  maxIn: normalizeNumber(payload?.maxIn ?? payload?.MaxIn),
  basePi: normalizeNumber(payload?.basePi ?? payload?.BasePi),
  minUnitPi: normalizeNumber(payload?.minUnitPi ?? payload?.MinUnitPi),
  mangoEnabled: normalizeBoolean(payload?.mangoEnabled ?? payload?.MangoEnabled),
  boboEnabled: normalizeBoolean(payload?.boboEnabled ?? payload?.BoboEnabled),
  distanceThresholdM: normalizeNumber(payload?.distanceThresholdM ?? payload?.DistanceThresholdM),
  rakeRuleId: normalizeRakeRuleId(payload?.rakeRuleId ?? payload?.RakeRuleID),
  rakeRuleName: payload?.rakeRuleName ?? payload?.RakeRuleName,
  status: normalizeStatus(payload?.status ?? payload?.Status),
  createdAt: payload?.createdAt ?? payload?.CreatedAt ?? '',
  updatedAt: payload?.updatedAt ?? payload?.UpdatedAt ?? '',
});

export const fetchScenes = async (query: SceneQuery) => {
  const res = await http.get<PageResult<any>>('/admin/scenes', { params: query });
  return {
    ...res,
    items: Array.isArray(res.items) ? res.items.map(normalizeScene) : [],
  } satisfies PageResult<Scene>;
};

export const fetchSceneDetail = async (id: number) => {
  const detail = await http.get<any>(`/admin/scenes/${id}`);
  return normalizeScene(detail);
};

export const createScene = (payload: SceneFormModel) =>
  http.post('/admin/scenes', payload);

export const updateScene = (id: number, payload: SceneFormModel) =>
  http.put(`/admin/scenes/${id}`, payload);

export const updateSceneStatus = (id: number, status: 'enabled' | 'disabled') =>
  http.put(`/admin/scenes/${id}/status`, { status });

