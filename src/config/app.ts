export const APP_ENV = {
  API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api',
} as const;

export function getApiBaseUrl(): string {
  return APP_ENV.API_BASE_URL || '/api';
}

/**
 * Server-only backend origin used by Next.js Server Components and dev rewrites.
 */
export function getBackendApiUrl(): string {
  return process.env.BACKEND_API_URL ?? 'http://127.0.0.1:5000';
}
