export interface UserInfo {
  id: number;
  username: string;
  displayName: string;
  status: string;
  lastLoginAt: string;
  createdAt: string;
  nickname?: string;
  avatar?: string;
  role?: string;
  permissions?: string[];
}

export interface LoginResult {
  token: string;
  expireAt: string;
  admin: UserInfo;
}

export interface LoginPayload {
  username: string;
  password: string;
}

