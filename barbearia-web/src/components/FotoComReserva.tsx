import { useState } from 'react';
import { cn } from '@/lib/utils';
import { IconeFoto } from './icons';

interface FotoComReservaProps {
  url: string;
  descricao: string;
  className?: string;
}

/** Mostra a foto; se o endereço não carregar, mostra um quadro com a descrição. */
export function FotoComReserva({ url, descricao, className }: FotoComReservaProps) {
  const [falhou, setFalhou] = useState(false);

  if (falhou) {
    return (
      <div
        role="img"
        aria-label={descricao || 'Foto indisponível'}
        className={cn('grid place-items-center bg-accent p-4 text-center text-muted-foreground', className)}
      >
        <span className="grid justify-items-center gap-2 text-sm">
          <IconeFoto className="size-7" />
          Foto indisponível
        </span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={descricao || 'Foto da barbearia'}
      loading="lazy"
      onError={() => setFalhou(true)}
      className={cn('object-cover', className)}
    />
  );
}
