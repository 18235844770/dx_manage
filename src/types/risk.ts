export interface RiskAlert {
  id: number;
  type: 'same_ip' | 'nearby' | 'frequent_table' | 'abnormal_winrate';
  matchId: string;
  users: Array<{ id: number; nickname: string }>;
  distanceMeters?: number;
  frequency?: number;
  createdAt: string;
  status: 'pending' | 'resolved';
}

export interface RiskConfig {
  defaultDistance: number;
  tableFrequencyThreshold: number;
  abnormalWinrateThreshold: number;
  allowNoLocation: boolean;
}

