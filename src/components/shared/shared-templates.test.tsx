// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Button } from '@/components/ui';

import { AppAlert, QueryErrorAlert } from './app-alert';
import { AppDialog } from './app-dialog';
import { ConfirmDialog, ConfirmDialogProvider, useConfirm } from './confirm-dialog';

function createProblemError(detail: string) {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
  return new AxiosError(
    'Request failed',
    'ERR_BAD_REQUEST',
    config,
    {},
    {
      config,
      data: {
        type: 'https://example.test/problems/rate_limit',
        title: 'Rate Limited',
        status: 429,
        detail,
      },
      headers: {},
      status: 429,
      statusText: 'Too Many Requests',
    },
  );
}

describe('shared alert & modal templates', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('QueryErrorAlert extracts RFC 9457 detail and invokes onRetry', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <QueryErrorAlert
        error={createProblemError('Upstream service temporarily unavailable.')}
        fallback="Fallback error"
        onRetry={onRetry}
      />,
    );

    expect(screen.getByText('Upstream service temporarily unavailable.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('AppAlert renders title, description, and custom action', () => {
    render(
      <AppAlert
        title="Heads up"
        description="Copy your token now."
        action={<Button size="sm">Dismiss</Button>}
      />,
    );

    expect(screen.getByText('Heads up')).toBeTruthy();
    expect(screen.getByText('Copy your token now.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeTruthy();
  });

  it('AppDialog hides close button and blocks close while busy', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    const { rerender } = render(
      <AppDialog
        open
        onOpenChange={onOpenChange}
        title="Create Item"
        description="Provide required fields."
        busy
      >
        <p>Form body</p>
      </AppDialog>,
    );

    expect(screen.getByText('Create Item')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /close/i })).toBeNull();

    await user.keyboard('{Escape}');
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(
      <AppDialog
        open
        onOpenChange={onOpenChange}
        title="Create Item"
        description="Provide required fields."
        busy={false}
      >
        <p>Form body</p>
      </AppDialog>,
    );

    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('ConfirmDialog disables actions and blocks Escape while loading', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Delete record?"
        description="This cannot be undone."
        confirmLabel="Delete"
        confirmLoadingLabel="Deleting…"
        confirmVariant="destructive"
        loading
        onConfirm={onConfirm}
      />,
    );

    const confirmBtn = screen.getByRole('button', { name: 'Deleting…' }) as HTMLButtonElement;
    const cancelBtn = screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement;
    expect(confirmBtn.disabled).toBe(true);
    expect(cancelBtn.disabled).toBe(true);

    await user.keyboard('{Escape}');
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('useConfirm supports cancel, async loading lock, and rejection propagation', async () => {
    const user = userEvent.setup();
    const results: string[] = [];
    let releaseAsync!: () => void;

    function Harness() {
      const confirm = useConfirm();

      return (
        <div>
          <Button
            onClick={async () => {
              const ok = await confirm({
                title: 'Cancel me',
                description: 'Testing cancel resolution',
              });
              results.push(`cancel:${String(ok)}`);
            }}
          >
            Trigger Cancel
          </Button>
          <Button
            onClick={async () => {
              const ok = await confirm({
                title: 'Async action',
                confirmLabel: 'Proceed',
                confirmLoadingLabel: 'Running…',
                onConfirm: () =>
                  new Promise<void>((resolve) => {
                    releaseAsync = resolve;
                  }),
              });
              results.push(`async:${String(ok)}`);
            }}
          >
            Trigger Async
          </Button>
          <Button
            onClick={async () => {
              try {
                await confirm({
                  title: 'Failing action',
                  confirmLabel: 'Fail',
                  onConfirm: async () => {
                    throw new Error('boom');
                  },
                });
              } catch (err) {
                results.push(`error:${(err as Error).message}`);
              }
            }}
          >
            Trigger Reject
          </Button>
        </div>
      );
    }

    render(
      <ConfirmDialogProvider>
        <Harness />
      </ConfirmDialogProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Trigger Cancel' }));
    expect(screen.getByText('Cancel me')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(results).toContain('cancel:false'));

    await user.click(screen.getByRole('button', { name: 'Trigger Async' }));
    await user.click(screen.getByRole('button', { name: 'Proceed' }));
    expect(screen.getByRole('button', { name: 'Running…' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.getByText('Async action')).toBeTruthy();
    releaseAsync();
    await waitFor(() => expect(results).toContain('async:true'));
    await waitFor(() => expect(screen.queryByText('Async action')).toBeNull());

    await user.click(screen.getByRole('button', { name: 'Trigger Reject' }));
    await user.click(screen.getByRole('button', { name: 'Fail' }));
    await waitFor(() => expect(results).toContain('error:boom'));
    await waitFor(() => expect(screen.queryByText('Failing action')).toBeNull());
  });
});
