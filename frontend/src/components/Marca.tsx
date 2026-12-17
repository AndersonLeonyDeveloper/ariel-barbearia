import { cn } from '@/lib/utils';

/** Nome da barbearia com a faixa do poste de barbeiro. */
export function Marca({ className, claro = false }: { className?: string; claro?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span aria-hidden="true" className="pole-stripes h-8 w-3 rounded-full ring-2 ring-chalk/70" />
      <span
        className={cn(
          'font-display text-[1.6rem] leading-none font-extrabold tracking-wide',
          claro ? 'text-chalk' : 'text-foreground',
        )}
      >
        Ariel Barbeiro
      </span>
    </span>
  );
}
