import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiErrorEvents } from './api-error-events';
import { ApiClientError, getApiErrorStatus, rejectApiClientError } from './api-request';

function createAxiosHttpError(status: number, quietStatuses?: readonly number[]): AxiosError {
  const config = {
    headers: new AxiosHeaders(),
    quietStatuses,
  } as InternalAxiosRequestConfig & { quietStatuses?: readonly number[] };

  return new AxiosError(
    'Request failed',
    'ERR_BAD_REQUEST',
    config,
    {},
    {
      config,
      data: { message: 'Failed' },
      headers: {},
      status,
      statusText: 'Bad Request',
    },
  );
}

describe('api-request', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('emits global error events for HTTP errors not listed in quietStatuses', async () => {
    const emitSpy = vi.spyOn(apiErrorEvents, 'emit').mockImplementation(() => {});
    const error = createAxiosHttpError(500, [404]);

    await expect(rejectApiClientError(error)).rejects.toBe(error);
    expect(emitSpy).toHaveBeenCalledWith(error);
  });

  it('suppresses global error events for HTTP statuses listed in quietStatuses', async () => {
    const emitSpy = vi.spyOn(apiErrorEvents, 'emit').mockImplementation(() => {});
    const error = createAxiosHttpError(404, [404]);

    await expect(rejectApiClientError(error)).rejects.toBe(error);
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('wraps network errors without a response into ApiClientError', async () => {
    const emitSpy = vi.spyOn(apiErrorEvents, 'emit').mockImplementation(() => {});
    const error = new AxiosError('Network down', 'ERR_NETWORK', undefined, {});

    await expect(rejectApiClientError(error)).rejects.toBeInstanceOf(ApiClientError);
    expect(emitSpy).toHaveBeenCalledWith(expect.any(ApiClientError));
  });

  it('extracts status from ApiClientError and AxiosError', () => {
    expect(getApiErrorStatus(new ApiClientError('Network Error', 0, null))).toBe(0);
    expect(getApiErrorStatus(createAxiosHttpError(422))).toBe(422);
    expect(getApiErrorStatus(new Error('Generic'))).toBeNull();
  });
});
