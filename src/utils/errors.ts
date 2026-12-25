import axios from 'axios';

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  [key: string]: unknown;
}

type ErrorPayload = {
  body?: { error?: unknown; message?: unknown };
  detail?: unknown;
  title?: unknown;
  error?: unknown;
  message?: unknown;
};

export function extractProblemDetails(error: unknown): ProblemDetails | null {
  if (!axios.isAxiosError(error)) {
    return null;
  }

  const data = error.response?.data;
  if (
    data &&
    typeof data === 'object' &&
    'type' in data &&
    'status' in data &&
    'detail' in data &&
    typeof (data as ProblemDetails).type === 'string' &&
    typeof (data as ProblemDetails).detail === 'string'
  ) {
    return data as ProblemDetails;
  }

  return null;
}

export function extractErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  const problem = extractProblemDetails(error);
  if (problem?.detail) {
    return problem.detail;
  }

  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ErrorPayload | string | undefined;
    if (typeof data === 'string') {
      return data;
    }

    // Backend exception envelopes often nest validation details under `body.message`
    // while top-level `message` is a generic label such as "Bad Request Exception".
    const detailedMessage = normalizeMessage(data?.body?.message);
    if (detailedMessage) {
      return detailedMessage;
    }

    const message = normalizeMessage(data?.message);
    if (message) {
      return message;
    }

    const detailedErrorMessage = normalizeMessage(data?.body?.error);
    if (detailedErrorMessage) {
      return detailedErrorMessage;
    }

    const errorMessage = normalizeMessage(data?.error);
    if (errorMessage) {
      return errorMessage;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export function extractPayloadMessage(payload: unknown): string | null {
  if (typeof payload === 'string') {
    return payload;
  }

  if (payload && typeof payload === 'object' && 'message' in payload) {
    return normalizeMessage((payload as ErrorPayload).message);
  }

  return null;
}

function normalizeMessage(value: unknown): string | null {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    const parts = value.filter((item): item is string => typeof item === 'string');
    return parts.length > 0 ? parts.join(' ') : null;
  }

  if (value && typeof value === 'object' && 'message' in value) {
    return normalizeMessage((value as { message?: unknown }).message);
  }

  return null;
}
