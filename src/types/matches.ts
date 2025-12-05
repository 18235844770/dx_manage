export interface Match {
  matchId: string;
  tableId: string;
  sceneName: string;
  startedAt: string;
  playerCount: number;
  winnerSeat: string;
  winnerPoints: number;
  rakePoints: number;
  mangoStreak: string;
  riskFlags: string[];
}

export interface MatchQuery {
  sceneId?: number;
  from?: string;
  to?: string;
  riskFlag?: string;
  page?: number;
  size?: number;
}

export interface MatchDetail {
  match: Match;
  seats: Array<{ seat: string; userAlias: string }>;
  rounds: Array<{
    round: number;
    time: string;
    action: string;
    detail: any;
  }>;
  rakeJson: any;
  agentShare: any;
}

