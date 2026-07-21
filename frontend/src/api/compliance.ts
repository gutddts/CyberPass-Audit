import apiClient from './client';
import type { ComplianceResult, ComplianceReport } from '../types';

export async function checkCompliance(
  password: string,
  standard: 'nist' | 'cis' | 'pci'
): Promise<{
  passwordLabel: string;
  analysis: { score: number; strength: string; entropy: number; length: number };
  compliance: ComplianceResult;
}> {
  const response = await apiClient.post('/compliance/check', { password, standard });
  return response.data;
}

export async function checkAllCompliance(password: string): Promise<{
  passwordLabel: string;
  analysis: { score: number; strength: string; entropy: number; length: number };
  overall: { passed: boolean; passedCount: number; totalStandards: number };
  standards: ComplianceResult[];
}> {
  const response = await apiClient.post('/compliance/check-all', { password });
  return response.data;
}

export async function generateComplianceReport(password: string): Promise<ComplianceReport> {
  const response = await apiClient.post<ComplianceReport>('/compliance/report', { password });
  return response.data;
}
