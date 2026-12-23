'use client';

import * as React from 'react';

import { cn } from '@/utils';

type UnstyledTablePartProps<T extends React.ElementType> = React.ComponentProps<T> & {
  unstyled?: boolean;
};

function Table({ className, unstyled = false, ...props }: UnstyledTablePartProps<'table'>) {
  return (
    <div
      data-slot="table-container"
      className={cn(unstyled ? 'contents' : 'relative w-full overflow-x-auto')}
    >
      <table
        data-slot="table"
        className={cn(!unstyled && 'w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, unstyled = false, ...props }: UnstyledTablePartProps<'thead'>) {
  return (
    <thead
      data-slot="table-header"
      className={cn(!unstyled && '[&_tr]:border-b', className)}
      {...props}
    />
  );
}

function TableBody({ className, unstyled = false, ...props }: UnstyledTablePartProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(!unstyled && '[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
}

function TableFooter({ className, unstyled = false, ...props }: UnstyledTablePartProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        !unstyled && 'border-t bg-muted/50 font-medium [&>tr]:last:border-b-0',
        className,
      )}
      {...props}
    />
  );
}

function TableRow({ className, unstyled = false, ...props }: UnstyledTablePartProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        !unstyled &&
          'border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted',
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, unstyled = false, ...props }: UnstyledTablePartProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        !unstyled &&
          'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, unstyled = false, ...props }: UnstyledTablePartProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        !unstyled && 'p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({
  className,
  unstyled = false,
  ...props
}: UnstyledTablePartProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(!unstyled && 'mt-4 text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };
