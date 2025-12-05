export type UserStatus = 'normal' | 'banned';

export interface User {
  ID: number;
  Phone: string;
  Nickname: string;
  Avatar?: string;
  LocationCity?: string;
  GPSLat?: number;
  GPSLng?: number;
  InviteCode?: string;
  BindAgentID?: number | null;
  AgentPath?: string;
  Status: UserStatus;
  CreatedAt: string;
  UpdatedAt?: string;
}

export interface UserQuery {
  phone?: string;
  inviteCode?: string;
  agentId?: number;
  status?: UserStatus;
  page?: number;
  size?: number;
}

export interface UserAdjustPointsPayload {
  amount: number;
  reason: string;
}

export interface UserWallet {
  UserID?: number;
  userId?: number;
  BalanceAvailable?: number;
  balanceAvailable?: number;
  BalanceFrozen?: number;
  balanceFrozen?: number;
  BalanceTotal?: number;
  balanceTotal?: number;
  UpdatedAt?: string;
  updatedAt?: string;
}

export interface UserWalletSetPayload {
  balanceAvailable?: number;
  balanceFrozen?: number;
}

export interface UserDetail extends User {
  Wallet?: UserWallet;
  wallet?: UserWallet;
  billingLogs?: Array<{
    ID?: number;
    id?: number;
    Type?: string;
    type?: string;
    Amount?: number;
    amount?: number;
    BalanceAfter?: number;
    balanceAfter?: number;
    CreatedAt?: string;
    createdAt?: string;
  }>;
  matches?: Array<{
    MatchID?: string;
    matchId?: string;
    Result?: string;
    result?: string;
    Delta?: number;
    delta?: number;
    CreatedAt?: string;
    createdAt?: string;
  }>;
  agentPath?: number[];
  AgentPath?: string;
}

