export type RakeRuleType = 'ratio' | 'fixed' | 'ladder';

export interface LadderStep {
  from: number;
  to: number;
  ratio: number;
}

export interface RakeRuleConfig {
  ratio?: number;
  min?: number;
  max?: number;
  fixedPoints?: number;
  ladder?: LadderStep[];
}

export interface RakeRule {
  id: number;
  name: string;
  type: RakeRuleType;
  status: 'enabled' | 'disabled';
  sceneCount: number;
  effectiveAt: string;
  remark?: string;
  configJson?: RakeRuleConfig;
  createdAt: string;
  updatedAt: string;
}

export interface RakeRuleQuery {
  type?: RakeRuleType;
  status?: 'enabled' | 'disabled';
  page?: number;
  size?: number;
}

export interface RakeRuleFormModel {
  name: string;
  type: RakeRuleType;
  remark?: string;
  configJson: RakeRuleConfig;
  status: 'enabled' | 'disabled';
  effectiveAt?: string;
}

export interface AgentRuleRecord {
  ID?: number;
  id?: number;
  MaxLevel?: number;
  maxLevel?: number;
  LevelRatiosJson?: Record<string, number>;
  levelRatiosJson?: Record<string, number>;
  BasePlatformRatio?: number;
  basePlatformRatio?: number;
  CreatedAt?: string;
  createdAt?: string;
  UpdatedAt?: string;
  updatedAt?: string;
}

export interface AgentRulePayload {
  maxLevel: number;
  levelRatiosJson: Record<string, number>;
  basePlatformRatio: number;
}

