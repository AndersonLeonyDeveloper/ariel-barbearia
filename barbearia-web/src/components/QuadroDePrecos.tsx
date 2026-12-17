import { Link } from 'react-router';
import { useServicosPorCategoria } from '@/lib/consultas';
import { cn } from '@/lib/utils';
import { EstadoErro } from './EstadoErro';

/** O quadro de preços da parede da barbearia, com os valores vindos da API. */
export function QuadroDePrecos({ className }: { className?: string }) {
  const { data, isLoading, isError, error, refetch } = useServicosPorCategoria();
  let linha = 0;

  return (
    <section
      id="valores"
      aria-labelledby="titulo-valores"
      className={cn('letterboard scroll-mt-24 rounded-xl p-6 shadow-[0_24px_48px_-24px_rgb(15_23_41/0.55)] sm:p-9', className)}
      data-testid="quadro-precos"
    >
      <h2 id="titulo-valores" className="text-center text-4xl font-extrabold tracking-wide sm:text-5xl">
        Tabela de preços
      </h2>

      {isLoading && (
        <div className="mt-8 grid gap-4" aria-label="Carregando valores">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-7 animate-pulse rounded bg-chalk/10" />
          ))}
        </div>
      )}

      {isError && <EstadoErro erro={error} aoTentarDeNovo={() => refetch()} claro className="mt-8" />}

      {data && (
        <div className="mt-7 grid gap-7">
          {data.map((grupo) => (
            <div key={grupo.categoria} data-testid={`grupo-${grupo.categoria}`}>
              <h3 className="border-b border-chalk/20 pb-1.5 text-xl font-bold tracking-wide text-tile">{grupo.descricao}</h3>
              {grupo.servicos.length === 0 ? (
                <p className="mt-3 text-sm text-chalk/70">Nenhum serviço nesta categoria por enquanto.</p>
              ) : (
                <ul className="mt-2">
                  {grupo.servicos.map((servico) => (
                    <li key={servico.id} className="board-line" style={{ animationDelay: `${linha++ * 55}ms` }}>
                      <Link
                        to={`/agendar?servico=${servico.id}`}
                        className="group flex items-baseline gap-3 rounded py-1.5 font-display text-[1.3rem] leading-tight font-semibold tracking-wide sm:text-[1.65rem]"
                        aria-label={`Agendar ${servico.nome}, ${servico.valorFormatado}`}
                        data-testid={`preco-servico-${servico.id}`}
                      >
                        <span className="group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                          {servico.nome}
                        </span>
                        <span className="leader" aria-hidden="true" />
                        <span className="font-extrabold whitespace-nowrap">{servico.valorFormatado}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <p className="text-sm text-chalk/75">Toque em um serviço para pedir horário. Dá para juntar mais de um no mesmo pedido.</p>
        </div>
      )}
    </section>
  );
}
