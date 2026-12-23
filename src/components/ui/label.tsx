import * as React from 'react';

import { cn } from '@/utils';

function Label({
  className,
  unstyled = false,
  ...props
}: React.ComponentProps<'label'> & { unstyled?: boolean }) {
  return (
    <label
      data-slot="label"
      className={cn(
        !unstyled &&
          'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export { Label };
