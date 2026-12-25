import axios, {
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from 'axios';

import { getApiBaseUrl } from '@/config';
import { extractPayloadMessage, joinUrl } from '@/utils';

import { apiErrorEvents } from './api-error-events';
import { apiMessageEvents } from './api-message-events';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

let currentCsrfToken: string | null = null;

export function setApiCsrfToken(token: string | null): void {
  currentCsrfToken = token?.trim() || null;
}

export function getApiCsrfToken(): string | null {
  return currentCsrfToken;
}

export type ApiRequestTarget = { baseUrl?: string };

export interface ApiRequestOptions extends Omit<AxiosRequestConfig, 'baseURL' | 'url'> {
  body?: unknown;
  /** HTTP status codes handled by the caller without emitting global error feedback. */
  quietStatuses?: readonly number[];
  target?: ApiRequestTarget;
}

interface InternalApiRequestConfig extends AxiosRequestConfig {
  quietStatuses?: readonly number[];
}

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly payload: unknown,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export function getApiErrorStatus(error: unknown): number | null {
  if (error instanceof ApiClientError) {
    return error.status;
  }

  if (axios.isAxiosError(error)) {
    return error.response?.status ?? null;
  }

  return null;
}

export function createApiClient(config?: AxiosRequestConfig): AxiosInstance {
  return axios.create({
    timeout: 300_000,
    withCredentials: true,
    headers: {
      'Cache-Control': 'no-cache',
      'Content-Type': 'application/json',
      Pragma: 'no-cache',
    },
    ...config,
  });
}

export function emitApiResponseMessage(response: AxiosResponse): void {
  const message = extractPayloadMessage(response.data);
  if (message) {
    apiMessageEvents.emit(message);
  }
}

export function rejectApiClientError(error: unknown): Promise<never> {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      const config = error.config as InternalApiRequestConfig | undefined;
      if (!config?.quietStatuses?.includes(error.response.status)) {
        apiErrorEvents.emit(error);
      }
      return Promise.reject(error);
    }

    if (error.request) {
      const apiError = new ApiClientError('Network Error', 0, {
        message: 'No response from server',
      });
      apiErrorEvents.emit(apiError);
      return Promise.reject(apiError);
    }

    const apiError = new ApiClientError('Request Error', 0, {
      message: error.message || 'Request failed',
    });
    apiErrorEvents.emit(apiError);
    return Promise.reject(apiError);
  }

  apiErrorEvents.emit(error);
  return Promise.reject(error);
}

export const apiClient = createApiClient();

apiClient.interceptors.request.use((config) => {
  const method = (config.method ?? 'GET').toUpperCase();
  if (MUTATING_METHODS.has(method) && currentCsrfToken) {
    const headers = AxiosHeaders.from(config.headers);
    if (!headers.has('X-CSRF-Token')) {
      headers.set('X-CSRF-Token', currentCsrfToken);
    }
    config.headers = headers;
  }
  return config;
});

apiClient.interceptors.response.use((response) => {
  emitApiResponseMessage(response);
  return response;
}, rejectApiClientError);

export async function executeApiRequest<TResponse>(
  client: AxiosInstance,
  path: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  const { body, data, quietStatuses, target, ...axiosOptions } = options;
  const requestConfig: InternalApiRequestConfig = {
    ...axiosOptions,
    data: body ?? data,
    quietStatuses,
    url: joinUrl(resolveApiBaseUrl(target), path),
  };
  const response = await client.request<TResponse>(requestConfig);

  return response.data;
}

export async function apiRequest<TResponse>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  return executeApiRequest<TResponse>(apiClient, path, options);
}

function resolveApiBaseUrl(target?: ApiRequestTarget): string {
  return target?.baseUrl ?? getApiBaseUrl();
}
