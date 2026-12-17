import { useState } from 'react';
import { EstadoErro, mensagemDoErro } from '@/components/EstadoErro';
import { IconeConversa } from '@/components/icons';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAgendamentos, useMudarStatus } from '@/lib/consultas';
import { diaDaSemanaCurto, diaDoMes, mesCurto } from '@/lib/datas';
import { linkWhatsAppCliente } from '@/lib/formatadores';
import type { Agendamento, StatusAgendamento } from '@/lib/types';
import { cn } from '@/lib/utils';

const FILTROS: { valor?: StatusAgendamento; rotulo: string }[] = [
  { valor: 'pendente', rotulo: 'A confirmar' },
  { valor: 'confirmado', rotulo: 'Confirmados' },
  { valor: 'cancelado', rotulo: 'Cancelados' },
  { valor: undefined, rotulo: 'Todos' },
];

const ROTULO_STATUS: Record<StatusAgendamento, string> = {
  pendente: 'A confirmar',
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
};

const VAZIO: Record<string, string> = {
  pendente: 'Nenhum pedido esperando confirmação.',
  confirmado: 'Nenhum pedido confirmado.',
  cancelado: 'Nenhum pedido cancelado.',
  todos: 'Nenhum pedido ainda. Eles aparecem aqui quando um cliente pede horário pelo site.',
};

const ordenar = (lista: Agendamento[]) =>
  [...lista].sort((a, b) => `${a.data}${a.horario}`.localeCompare(`${b.data}${b.horario}`));

export function PedidosPage() {
  const [filtro, setFiltro] = useState<StatusAgendamento | undefined>('pendente');
  const { data, isLoading, isError, error, refetch } = useAgendamentos(filtro);
  const mudarStatus = useMudarStatus();

  return (
    <div>
      <h1 className="text-5xl font-extrabold">Pedidos de horário</h1>
      <p className="mt-1 text-muted-foreground">
        Combine com o cliente pelo WhatsApp e registre aqui se o horário ficou confirmado ou foi cancelado.
      </p>

      <div role="tablist" aria-label="Filtrar pedidos" className="mt-6 flex flex-wrap gap-2">
        {FILTROS.map(({ valor, rotulo }) => (
          <button
            key={rotulo}
            type="button"
            role="tab"
            aria-selected={filtro === valor}
            onClick={() => setFiltro(valor)}
            data-testid={`filtro-${valor ?? 'todos'}`}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
              filtro === valor ? 'border-foreground bg-foreground text-background' : 'bg-surface hover:border-input',
            )}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {mudarStatus.isError && (
        <Alert tom="erro" className="mt-5" testId="erro-status">
          {mensagemDoErro(mudarStatus.error)}
        </Alert>
      )}

      <div className="mt-6">
        {isLoading && (
          <div className="grid gap-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        )}
        {isError && <EstadoErro erro={error} aoTentarDeNovo={() => refetch()} />}
        {data && data.itens.length === 0 && (
          <p className="rounded-lg border border-dashed px-5 py-10 text-center text-muted-foreground" data-testid="lista-pedidos-vazia">
            {VAZIO[filtro ?? 'todos']}
          </p>
        )}
        {data && data.itens.length > 0 && (
          <ul className="grid gap-3" data-testid="lista-pedidos">
            {ordenar(data.itens).map((pedido) => (
              <CartaoPedido
                key={pedido.id}
                pedido={pedido}
                ocupado={mudarStatus.isPending && mudarStatus.variables?.id === pedido.id}
                aoMudar={(status) => mudarStatus.mutate({ id: pedido.id, status })}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function CartaoPedido({
  pedido,
  ocupado,
  aoMudar,
}: {
  pedido: Agendamento;
  ocupado: boolean;
  aoMudar: (status: StatusAgendamento) => void;
}) {
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false);
  const podeConfirmar = pedido.status === 'pendente';
  const podeCancelar = pedido.status !== 'cancelado';

  return (
    <li
      className={cn(
        'grid gap-4 rounded-lg border bg-surface p-4 sm:grid-cols-[5rem_1fr_auto] sm:items-center sm:p-5',
        pedido.status === 'cancelado' && 'opacity-70',
      )}
      data-testid={`pedido-${pedido.id}`}
    >
      <div className="flex items-baseline gap-3 sm:grid sm:justify-items-center sm:gap-0 sm:border-r sm:pr-4">
        <span className="text-sm font-semibold text-muted-foreground">{diaDaSemanaCurto(pedido.data)}</span>
        <span className="font-display text-4xl leading-none font-extrabold">{diaDoMes(pedido.data)}</span>
        <span className="text-sm text-muted-foreground">{mesCurto(pedido.data)}</span>
        <span className="font-display text-2xl font-bold sm:mt-1">{pedido.horario}</span>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-lg font-semibold">{pedido.cliente.nome}</p>
          <Badge tom={pedido.status} data-testid={`status-pedido-${pedido.id}`}>
            {ROTULO_STATUS[pedido.status]}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {pedido.servicos.map((servico) => servico.nome).join(' + ')}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold">{pedido.valorTotalFormatado}</span>
          <a
            href={linkWhatsAppCliente(pedido.cliente.telefone)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-primary"
          >
            <IconeConversa /> {pedido.cliente.telefoneFormatado}
          </a>
        </p>
      </div>

      <div className="flex flex-wrap gap-2 sm:justify-end">
        {confirmandoCancelamento ? (
          <>
            <span className="self-center text-sm font-semibold">Cancelar este pedido?</span>
            <Button
              variant="danger"
              size="sm"
              disabled={ocupado}
              onClick={() => {
                aoMudar('cancelado');
                setConfirmandoCancelamento(false);
              }}
              data-testid={`confirmar-cancelamento-${pedido.id}`}
            >
              Sim, cancelar
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmandoCancelamento(false)}>
              Não
            </Button>
          </>
        ) : (
          <>
            {podeConfirmar && (
              <Button size="sm" disabled={ocupado} onClick={() => aoMudar('confirmado')} data-testid={`botao-confirmar-${pedido.id}`}>
                Confirmar horário
              </Button>
            )}
            {podeCancelar && (
              <Button
                variant="outline"
                size="sm"
                disabled={ocupado}
                onClick={() => setConfirmandoCancelamento(true)}
                data-testid={`botao-cancelar-${pedido.id}`}
              >
                Cancelar
              </Button>
            )}
          </>
        )}
      </div>
    </li>
  );
}
