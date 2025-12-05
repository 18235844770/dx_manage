export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
  traceId?: string;
}

export interface PageResult<T> {
  items: T[];
  total: number;
  page?: number;
  size?: number;
}

