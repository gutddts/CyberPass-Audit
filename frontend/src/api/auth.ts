import apiClient from './client';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../types';

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/login', data);
  return response.data;
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/register', data);
  return response.data;
}

export async function getMe(): Promise<{ user: User }> {
  const response = await apiClient.get<{ user: User }>('/auth/me');
  return response.data;
}

export async function seedAdmin(): Promise<{ message: string; credentials?: { email: string; password: string } }> {
  const response = await apiClient.post('/auth/seed-admin');
  return response.data;
}
