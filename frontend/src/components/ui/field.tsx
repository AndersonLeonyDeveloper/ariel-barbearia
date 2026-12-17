import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FieldProps {
  id: string;
  label: string;
  erro?: string;
  dica?: string;
  className?: string;
  children: ReactNode;
}

/** Rótulo + campo + dica + mensagem de erro ligada ao campo (aria-describedby). */
export function Field({ id, label, erro, dica, className, children }: FieldProps) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {dica && !erro && (
        <p id={`${id}-dica`} className="text-sm text-muted-foreground">
          {dica}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} role="alert" className="text-sm font-medium text-danger" data-testid={`erro-${id}`}>
          {erro}
        </p>
      )}
    </div>
  );
}

/** Props de acessibilidade para o campo dentro de <Field>. */
export function ariaCampo(id: string, erro?: string, dica?: string) {
  return {
    id,
    'aria-invalid': erro ? true : undefined,
    'aria-describedby': erro ? `${id}-erro` : dica ? `${id}-dica` : undefined,
  };
}
