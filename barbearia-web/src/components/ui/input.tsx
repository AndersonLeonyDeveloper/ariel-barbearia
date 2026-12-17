import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
}

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-md border border-input bg-surface px-3 text-base text-foreground placeholder:text-muted-foreground/80 aria-[invalid=true]:border-danger',
        className,
      )}
      {...props}
    />
  );
}
