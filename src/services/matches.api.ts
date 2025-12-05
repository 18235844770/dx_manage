import http from './http';
import type { PageResult } from '../types/api';
import type { Match, MatchDetail, MatchQuery } from '../types/matches';

export const fetchMatches = (query: MatchQuery) =>
  http.get<PageResult<Match>>('/admin/matches', { params: query });

export const fetchMatchDetail = (id: string) =>
  http.get<MatchDetail>(`/admin/matches/${id}`);

export const exportMatches = (query: MatchQuery) =>
  http.get<Blob>('/admin/matches/export', {
    params: query,
    responseType: 'blob',
  });

