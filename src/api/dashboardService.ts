import { api } from './apiClient';

export type Days = 7 | 30;
export interface DashboardData {
  orders: number;
  success: number;
  pending: number;
  failed: number;
  products: number;
  nominals: number;
  payments: {date: string; amount: number}[];
  recent: {id: number; refId: string; product: string; amount: number; status: string}[];
}

export const dashboardService = {
  summary: (days: Days) => api.get<DashboardData>('/api/v1/dashboard?days=' + days),
};
