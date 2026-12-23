import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it } from 'vitest';

import { extractErrorMessage } from './errors';

function createAxiosErrorWithData(data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
  return new AxiosError(
    'Request failed',
    'ERR_BAD_REQUEST',
    config,
    {},
    {
      config,
      data,
      headers: {},
      status: 400,
      statusText: 'Bad Request',
    },
  );
}

describe('extractErrorMessage', () => {
  it('prefers nested body.message validation details over generic top-level message', () => {
    const error = createAxiosErrorWithData({
      message: 'Bad Request Exception',
      body: {
        message: ['email must be an email', 'name should not be empty'],
      },
    });

    expect(extractErrorMessage(error)).toBe('email must be an email name should not be empty');
  });

  it('falls back to top-level message, error, Error.message, and default fallback', () => {
    expect(extractErrorMessage(createAxiosErrorWithData({ message: 'Conflict' }))).toBe('Conflict');
    expect(extractErrorMessage(createAxiosErrorWithData({ error: 'Forbidden' }))).toBe('Forbidden');
    expect(extractErrorMessage(createAxiosErrorWithData('Plain text error'))).toBe(
      'Plain text error',
    );
    expect(extractErrorMessage(new Error('Boom'))).toBe('Boom');
    expect(extractErrorMessage(null, 'Fallback message')).toBe('Fallback message');
  });
});
