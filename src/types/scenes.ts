export type SceneStatus = 'enabled' | 'disabled';

export interface Scene {
  id: number;
  name: string;
  seatCount: number;
  minIn: number;
  maxIn: number;
  basePi: number;
  minUnitPi: number;
  mangoEnabled: boolean;
  boboEnabled: boolean;
  distanceThresholdM: number;
  rakeRuleId: number | null;
  rakeRuleName?: string;
  status: SceneStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SceneQuery {
  name?: string;
  status?: SceneStatus;
  page?: number;
  size?: number;
}

export interface SceneFormModel {
  name: string;
  seatCount: number;
  minIn: number;
  maxIn: number;
  basePi: number;
  minUnitPi: number;
  mangoEnabled: boolean;
  boboEnabled: boolean;
  distanceThresholdM: number;
  rakeRuleId: number | null;
  status: SceneStatus;
}

export interface RakeRuleOption {
  id: number;
  name: string;
}

