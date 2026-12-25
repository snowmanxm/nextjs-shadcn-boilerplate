'use client';

import { useQuery } from '@tanstack/react-query';

import { apiRequest, queryKeys } from '@/api';

export interface HealthResponse {
  status: string;
}

export function useHealthQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: () => apiRequest<HealthResponse>('/health', { quietStatuses: [404, 503] }),
    enabled: options?.enabled ?? true,
  });
}
