import apiClient from './client';
import type { User, PaginatedResponse } from '../types';

export async function getUsers(
  page: number = 1,
  limit: number = 20,
  search?: string
): Promise<PaginatedResponse<User>> {
  const response = await apiClient.get('/users', { params: { page, limit, search } });
  return response.data;
}

export async function createUser(data: {
  email: string;
  username: string;
  password: string;
  role?: 'user' | 'admin';
}): Promise<{ user: User }> {
  const response = await apiClient.post('/users', data);
  return response.data;
}

export async function updateUser(
  id: number,
  data: Partial<{
    email: string;
    username: string;
    password: string;
    role: 'user' | 'admin';
    is_active: boolean;
  }>
): Promise<{ user: User }> {
  const response = await apiClient.put(`/users/${id}`, data);
  return response.data;
}

export async function deleteUser(id: number): Promise<void> {
  await apiClient.delete(`/users/${id}`);
}
