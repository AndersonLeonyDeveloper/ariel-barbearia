import type { Ref, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>;
}

/** Select nativo com o visual dos outros campos (funciona bem no celular). */
export function Select({ className, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        'h-11 w-full rounded-md border border-input bg-surface px-3 text-base text-foreground aria-[invalid=true]:border-danger',
        className,
      )}
      {...props}
    />
  );
}
