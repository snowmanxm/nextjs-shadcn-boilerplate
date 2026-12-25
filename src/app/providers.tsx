'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { type PropsWithChildren, useEffect, useState } from 'react';

import { apiErrorEvents, apiMessageEvents, createQueryClient } from '@/api';
import { ConfirmDialogProvider } from '@/components/shared';
import { Toaster, toast } from '@/components/ui';
import { extractErrorMessage } from '@/utils';

export function Providers({ children, nonce }: PropsWithChildren<{ nonce?: string }>) {
  const [queryClient] = useState(() => createQueryClient());

  useEffect(() => {
    return apiErrorEvents.onError((error: unknown) => {
      toast.error(extractErrorMessage(error, 'Something went wrong.'));
    });
  }, []);

  useEffect(() => {
    return apiMessageEvents.onMessage((message) => {
      toast(message);
    });
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
      nonce={nonce}
    >
      <QueryClientProvider client={queryClient}>
        <ConfirmDialogProvider>{children}</ConfirmDialogProvider>
      </QueryClientProvider>
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}
