import apiClient from './client';
import type {
  AuditResponse,
  BulkAuditResponse,
  AuditHistoryRecord,
  AuditStats,
  PaginatedResponse,
} from '../types';

export async function checkPassword(password: string, label?: string): Promise<AuditResponse> {
  const response = await apiClient.post<AuditResponse>('/audit/check', { password, label });
  return response.data;
}

export async function bulkCheck(
  passwords: Array<{ password: string; label?: string }>
): Promise<BulkAuditResponse> {
  const response = await apiClient.post<BulkAuditResponse>('/audit/bulk', { passwords });
  return response.data;
}

export async function getHistory(
  page: number = 1,
  limit: number = 20
): Promise<PaginatedResponse<AuditHistoryRecord>> {
  const response = await apiClient.get('/audit/history', { params: { page, limit } });
  return response.data;
}

export async function getHistoryDetail(id: number): Promise<AuditHistoryRecord> {
  const response = await apiClient.get(`/audit/history/${id}`);
  return response.data;
}

export async function deleteHistory(id: number): Promise<void> {
  await apiClient.delete(`/audit/history/${id}`);
}

export async function getStats(): Promise<AuditStats> {
  const response = await apiClient.get<AuditStats>('/audit/stats');
  return response.data;
}
