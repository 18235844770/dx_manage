export interface RechargeReportItem {
  date: string;
  amount: number;
  count: number;
  tierBreakdown: Record<string, number>;
}

export interface RakeReportItem {
  sceneName: string;
  date: string;
  rakeAmount: number;
  ladderHitRatio: number;
}

export interface AgentProfitItem {
  level: number;
  amount: number;
}

export interface AgentTopItem {
  agentId: number;
  nickname: string;
  amount: number;
}

