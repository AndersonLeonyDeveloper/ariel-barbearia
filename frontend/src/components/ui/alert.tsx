import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface AlertProps {
  tom?: 'erro' | 'sucesso' | 'info';
  titulo?: string;
  children?: ReactNode;
  className?: string;
  testId?: string;
}

const tons = {
  erro: 'border-danger/30 bg-danger-soft text-danger',
  sucesso: 'border-success/30 bg-success-soft text-success',
  info: 'border-border bg-muted text-foreground',
};

export function Alert({ tom = 'info', titulo, children, className, testId }: AlertProps) {
  return (
    <div
      role={tom === 'erro' ? 'alert' : 'status'}
      data-testid={testId}
      className={cn('rounded-md border px-4 py-3 text-sm', tons[tom], className)}
    >
      {titulo && <p className="font-semibold">{titulo}</p>}
      {children && <div className={cn(titulo && 'mt-0.5')}>{children}</div>}
    </div>
  );
}
