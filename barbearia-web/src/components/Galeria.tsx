import { useState } from 'react';
import { useFotos } from '@/lib/consultas';
import type { CategoriaFoto } from '@/lib/types';
import { cn } from '@/lib/utils';
import { EstadoErro } from './EstadoErro';
import { FotoComReserva } from './FotoComReserva';
import { Skeleton } from './ui/skeleton';

const ABAS: { valor: CategoriaFoto; rotulo: string }[] = [
  { valor: 'cortes', rotulo: 'Cortes' },
  { valor: 'espaco', rotulo: 'Espaço' },
];

export function Galeria() {
  const [aba, setAba] = useState<CategoriaFoto>('cortes');
  const { data, isLoading, isError, error, refetch } = useFotos(aba);

  return (
    <section id="fotos" aria-labelledby="titulo-fotos" className="scroll-mt-24" data-testid="galeria">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="titulo-fotos" className="text-5xl font-extrabold sm:text-6xl">
          Fotos
        </h2>
        <div role="tablist" aria-label="Galerias" className="inline-flex rounded-lg bg-muted p-1">
          {ABAS.map(({ valor, rotulo }) => (
            <button
              key={valor}
              type="button"
              role="tab"
              id={`aba-${valor}`}
              aria-selected={aba === valor}
              aria-controls="painel-fotos"
              onClick={() => setAba(valor)}
              data-testid={`aba-fotos-${valor}`}
              className={cn(
                'rounded-md px-4 py-2 text-sm font-semibold transition-colors',
                aba === valor ? 'bg-surface text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      <div id="painel-fotos" role="tabpanel" aria-labelledby={`aba-${aba}`} className="mt-6">
        {isLoading && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="aspect-[4/5]" />
            ))}
          </div>
        )}
        {isError && <EstadoErro erro={error} aoTentarDeNovo={() => refetch()} />}
        {data && data.itens.length === 0 && (
          <p className="text-muted-foreground">Ainda não tem fotos nesta galeria.</p>
        )}
        {data && data.itens.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {data.itens.map((foto) => (
              <li key={foto.id} data-testid={`foto-${foto.id}`}>
                <figure className="grid gap-2">
                  <FotoComReserva url={foto.url} descricao={foto.descricao} className="aspect-[4/5] w-full rounded-lg" />
                  {foto.descricao && <figcaption className="text-sm text-muted-foreground">{foto.descricao}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
