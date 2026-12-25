'use client';

import { RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

import { Alert, AlertDescription, AlertTitle, Button } from '@/components/ui';
import { cn, extractErrorMessage } from '@/utils';

export interface AppAlertProps {
  variant?: 'default' | 'destructive';
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function AppAlert({
  variant = 'default',
  title,
  description,
  icon,
  action,
  children,
  className,
}: AppAlertProps) {
  const body = children ?? description;

  return (
    <Alert variant={variant} className={className}>
      {icon}
      {title && <AlertTitle>{title}</AlertTitle>}
      {(body || action) && (
        <AlertDescription
          className={cn(action ? 'flex flex-wrap items-center justify-between gap-3' : undefined)}
        >
          {body && <div className="min-w-0 flex-1">{body}</div>}
          {action && <div className="shrink-0">{action}</div>}
        </AlertDescription>
      )}
    </Alert>
  );
}

export interface QueryErrorAlertProps {
  error: unknown;
  fallback?: string;
  onRetry?: () => void;
  retryLabel?: string;
  isRetrying?: boolean;
  className?: string;
}

export function QueryErrorAlert({
  error,
  fallback = 'Something went wrong while loading data.',
  onRetry,
  retryLabel = 'Retry',
  isRetrying = false,
  className,
}: QueryErrorAlertProps) {
  return (
    <AppAlert
      variant="destructive"
      className={className}
      description={extractErrorMessage(error, fallback)}
      action={
        onRetry ? (
          <Button size="sm" variant="outline" disabled={isRetrying} onClick={onRetry}>
            <RefreshCw className={cn('mr-1.5 size-3.5', isRetrying && 'animate-spin')} />
            {retryLabel}
          </Button>
        ) : undefined
      }
    />
  );
}
