import type { HealthCheckResponse } from '@/types/api';

import { apiGetJson } from './client';

export function fetchHealth(): Promise<HealthCheckResponse> {
  return apiGetJson<HealthCheckResponse>('/health');
}
