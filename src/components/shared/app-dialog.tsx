'use client';

import type { ReactNode } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { cn } from '@/utils';

export type AppDialogSize = 'sm' | 'md' | 'lg' | 'xl';

const dialogSizeClassMap: Record<AppDialogSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  xl: 'sm:max-w-xl',
};

export interface AppDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  size?: AppDialogSize;
  busy?: boolean;
  showCloseButton?: boolean;
  footer?: ReactNode;
  contentClassName?: string;
  children: ReactNode;
}

export function AppDialog({
  open,
  onOpenChange,
  title,
  description,
  size = 'md',
  busy = false,
  showCloseButton = true,
  footer,
  contentClassName,
  children,
}: AppDialogProps) {
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && busy) {
      return;
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(dialogSizeClassMap[size], contentClassName)}
        showCloseButton={showCloseButton && !busy}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}
