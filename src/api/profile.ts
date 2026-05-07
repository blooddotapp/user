import { apiGetJsonWithAuth, apiPatchJsonWithAuth } from '@/api/client';
import type { AuthResponse, UpdateProfilePayload } from '@/types/api';

export function fetchProfile(token: string): Promise<AuthResponse> {
  return apiGetJsonWithAuth<AuthResponse>('/auth/profile', token);
}

export function updateProfile(token: string, payload: UpdateProfilePayload): Promise<AuthResponse> {
  return apiPatchJsonWithAuth<AuthResponse, UpdateProfilePayload>('/auth/profile', payload, token);
}
