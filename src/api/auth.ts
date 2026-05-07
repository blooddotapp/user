import { apiPostJson } from '@/api/client';
import type { AuthResponse, LoginPayload, RegisterPayload } from '@/types/api';

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  return apiPostJson<AuthResponse, LoginPayload>('/auth/login', payload);
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  return apiPostJson<AuthResponse, RegisterPayload>('/auth/register', payload);
}
