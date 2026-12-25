'use client';

import {
  type PropsWithChildren,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  details?: ReactNode;
  confirmLabel?: string;
  confirmLoadingLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'default' | 'destructive';
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  details,
  confirmLabel = 'Confirm',
  confirmLoadingLabel = 'Working…',
  cancelLabel = 'Cancel',
  confirmVariant = 'default',
  loading = false,
  onConfirm,
}: ConfirmDialogProps) {
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && loading) {
      return;
    }
    onOpenChange(nextOpen);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        {details}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction variant={confirmVariant} disabled={loading} onClick={onConfirm}>
            {loading ? confirmLoadingLabel : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  details?: ReactNode;
  confirmLabel?: string;
  confirmLoadingLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'default' | 'destructive';
  onConfirm?: () => void | Promise<void>;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

interface PendingConfirmRequest {
  options: ConfirmOptions;
  resolve: (confirmed: boolean) => void;
  reject: (error: unknown) => void;
}

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function ConfirmDialogProvider({ children }: PropsWithChildren) {
  const [pending, setPending] = useState<PendingConfirmRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const pendingRef = useRef<PendingConfirmRequest | null>(null);

  const confirm = useCallback<ConfirmFn>((options) => {
    return new Promise<boolean>((resolve, reject) => {
      if (pendingRef.current) {
        pendingRef.current.resolve(false);
      }
      const next: PendingConfirmRequest = { options, resolve, reject };
      pendingRef.current = next;
      setLoading(false);
      setPending(next);
    });
  }, []);

  const handleOpenChange = useCallback((open: boolean) => {
    if (!open && pendingRef.current) {
      const current = pendingRef.current;
      pendingRef.current = null;
      setPending(null);
      setLoading(false);
      current.resolve(false);
    }
  }, []);

  const handleConfirm = useCallback(async () => {
    const current = pendingRef.current;
    if (!current) {
      return;
    }

    if (!current.options.onConfirm) {
      pendingRef.current = null;
      setPending(null);
      current.resolve(true);
      return;
    }

    setLoading(true);
    try {
      await current.options.onConfirm();
      pendingRef.current = null;
      setPending(null);
      setLoading(false);
      current.resolve(true);
    } catch (error) {
      pendingRef.current = null;
      setPending(null);
      setLoading(false);
      current.reject(error);
    }
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmDialog
        open={Boolean(pending)}
        onOpenChange={handleOpenChange}
        title={pending?.options.title ?? ''}
        description={pending?.options.description}
        details={pending?.options.details}
        confirmLabel={pending?.options.confirmLabel}
        confirmLoadingLabel={pending?.options.confirmLoadingLabel}
        cancelLabel={pending?.options.cancelLabel}
        confirmVariant={pending?.options.confirmVariant}
        loading={loading}
        onConfirm={handleConfirm}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext);
  if (!confirm) {
    throw new Error('useConfirm must be used within a ConfirmDialogProvider.');
  }
  return confirm;
}
