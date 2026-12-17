import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', {
  variants: {
    tom: {
      neutro: 'bg-muted text-muted-foreground',
      pendente: 'bg-warning-soft text-warning',
      confirmado: 'bg-success-soft text-success',
      cancelado: 'bg-danger-soft text-danger',
    },
  },
  defaultVariants: { tom: 'neutro' },
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tom, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tom }), className)} {...props} />;
}
