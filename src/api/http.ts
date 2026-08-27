import { apiClient } from '@/api/client';
import type { ApiResponse } from '@/types/api.types';

export function readApiData<T>(response: { data: ApiResponse<T> }): T {
  if (response.data?.data === undefined) {
    throw new Error('Unexpected API response.');
  }
  return response.data.data;
}

export function asList<T>(data: T[] | unknown): T[] {
  if (!Array.isArray(data)) {
    throw new Error('Unexpected API response: expected a list.');
  }
  return data;
}

export async function getApi<T>(path: string, params?: Record<string, unknown>): Promise<T> {
  const response = await apiClient.get<ApiResponse<T>>(path, { params });
  return readApiData(response);
}

export async function postApi<T, B>(path: string, body: B): Promise<T> {
  const response = await apiClient.post<ApiResponse<T>>(path, body);
  return readApiData(response);
}

export async function putApi<T, B>(path: string, body: B): Promise<T> {
  const response = await apiClient.put<ApiResponse<T>>(path, body);
  return readApiData(response);
}

export async function patchApi<T, B>(path: string, body: B): Promise<T> {
  const response = await apiClient.patch<ApiResponse<T>>(path, body);
  return readApiData(response);
}
