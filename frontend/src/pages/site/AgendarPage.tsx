import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { EstadoErro } from '@/components/EstadoErro';
import { IconeCheck, IconeConversa, IconeVoltar } from '@/components/icons';
import { Alert } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Field, ariaCampo } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api';
import { useCriarAgendamento, useServicosPorCategoria } from '@/lib/consultas';
import {
  adicionarDias,
  diaDaSemana,
  diaDaSemanaCurto,
  diaDoMes,
  estaNoPassado,
  formatarDataBR,
  hoje,
  horariosSugeridos,
  mesCurto,
} from '@/lib/datas';
import { formatarMoeda, mascararTelefone, somar } from '@/lib/formatadores';
import type { Agendamento, Servico } from '@/lib/types';
import { cn } from '@/lib/utils';
import { dadosClienteSchema, diaHorarioSchema, escolhaServicosSchema, type DadosCliente } from '@/lib/validacoes';

const ETAPAS = ['Serviços', 'Dia e horário', 'Seus dados', 'Revisão'] as const;
type Etapa = 0 | 1 | 2 | 3;

// Em qual etapa o usuário corrige cada campo que a API recusar.
const ETAPA_DO_CAMPO: Record<string, Etapa> = { servicoIds: 0, data: 1, horario: 1, nome: 2, telefone: 2 };

export function AgendarPage() {
  const location = useLocation();
  const servicoInicial = Number(new URLSearchParams(location.search).get('servico')) || null;

  const { data: grupos, isLoading, isError, error, refetch } = useServicosPorCategoria();
  const criar = useCriarAgendamento();

  const [etapa, setEtapa] = useState<Etapa>(0);
  const [servicoIds, setServicoIds] = useState<number[]>(servicoInicial ? [servicoInicial] : []);
  const [data, setData] = useState('');
  const [horario, setHorario] = useState('');
  const [cliente, setCliente] = useState<DadosCliente>({ nome: '', telefone: '' });
  const [erroEtapa, setErroEtapa] = useState<string | null>(null);
  const [pedido, setPedido] = useState<Agendamento | null>(null);

  const todosServicos = useMemo(() => grupos?.flatMap((grupo) => grupo.servicos) ?? [], [grupos]);
  const escolhidos = todosServicos.filter((servico) => servicoIds.includes(servico.id));
  const total = somar(escolhidos.map((servico) => servico.valor));

  function irPara(proxima: Etapa) {
    setErroEtapa(null);
    criar.reset();
    setEtapa(proxima);
    window.scrollTo({ top: 0 });
  }

  function continuar() {
    if (etapa === 0) {
      const resultado = escolhaServicosSchema.safeParse(escolhidos.map((servico) => servico.id));
      if (!resultado.success) return setErroEtapa(resultado.error.issues[0].message);
      return irPara(1);
    }
    if (etapa === 1) {
      const resultado = diaHorarioSchema.safeParse({ data, horario });
      if (!resultado.success) return setErroEtapa(resultado.error.issues[0].message);
      return irPara(2);
    }
  }

  function enviar() {
    criar.mutate(
      { nome: cliente.nome, telefone: cliente.telefone, servicoIds: escolhidos.map((s) => s.id), data, horario },
      { onSuccess: (resposta) => setPedido(resposta) },
    );
  }

  function recomecar() {
    setPedido(null);
    setServicoIds([]);
    setData('');
    setHorario('');
    setCliente({ nome: '', telefone: '' });
    irPara(0);
  }

  if (pedido) return <PedidoEnviado pedido={pedido} aoRecomecar={recomecar} />;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-36 sm:px-6 sm:pt-12">
      <h1 className="text-5xl font-extrabold sm:text-6xl">Pedir horário</h1>
      <p className="mt-2 text-muted-foreground">Leva menos de um minuto. O Ariel confirma o horário pelo WhatsApp.</p>

      <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Etapas do pedido" data-testid="etapas">
        {ETAPAS.map((nome, indice) => {
          const estado = indice < etapa ? 'feita' : indice === etapa ? 'atual' : 'futura';
          return (
            <li key={nome} aria-current={estado === 'atual' ? 'step' : undefined} className="grid gap-2">
              <span
                className={cn(
                  'h-1.5 rounded-full',
                  estado === 'futura' ? 'bg-muted' : estado === 'atual' ? 'bg-primary' : 'bg-foreground',
                )}
              />
              <span
                className={cn(
                  'text-xs font-semibold sm:text-sm',
                  estado === 'atual' ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                <span className="sr-only">Etapa {indice + 1}: </span>
                {nome}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-8">
        {isLoading && (
          <div className="grid gap-3">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        )}
        {isError && <EstadoErro erro={error} aoTentarDeNovo={() => refetch()} />}

        {grupos && etapa === 0 && (
          <EtapaServicos
            grupos={grupos}
            selecionados={servicoIds}
            aoAlternar={(id) => {
              setErroEtapa(null);
              setServicoIds((atual) => (atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]));
            }}
          />
        )}

        {grupos && etapa === 1 && (
          <EtapaDiaHorario
            data={data}
            horario={horario}
            aoMudarData={(valor) => {
              setErroEtapa(null);
              setData(valor);
              if (horario && estaNoPassado(valor, horario)) setHorario('');
            }}
            aoMudarHorario={(valor) => {
              setErroEtapa(null);
              setHorario(valor);
            }}
          />
        )}

        {grupos && etapa === 2 && (
          <EtapaDados
            inicial={cliente}
            aoVoltar={() => irPara(1)}
            aoContinuar={(dados) => {
              setCliente(dados);
              irPara(3);
            }}
          />
        )}

        {grupos && etapa === 3 && (
          <EtapaRevisao
            escolhidos={escolhidos}
            total={total}
            data={data}
            horario={horario}
            cliente={cliente}
            aoEditar={irPara}
          />
        )}

        {erroEtapa && (
          <Alert tom="erro" className="mt-5" testId="erro-etapa">
            {erroEtapa}
          </Alert>
        )}

        {criar.isError && <ErroDoEnvio erro={criar.error} aoCorrigir={irPara} />}
      </div>

      {grupos && etapa !== 2 && (
        <BarraDeAcoes
          total={total}
          quantidade={escolhidos.length}
          etapa={etapa}
          enviando={criar.isPending}
          aoVoltar={() => irPara((etapa - 1) as Etapa)}
          aoContinuar={continuar}
          aoEnviar={enviar}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Etapa 1

function EtapaServicos({
  grupos,
  selecionados,
  aoAlternar,
}: {
  grupos: { categoria: string; descricao: string; servicos: Servico[] }[];
  selecionados: number[];
  aoAlternar: (id: number) => void;
}) {
  return (
    <fieldset>
      <legend className="font-display text-3xl font-bold">O que você quer fazer?</legend>
      <p className="mt-1 text-sm text-muted-foreground">Pode marcar mais de um.</p>
      <div className="mt-5 grid gap-6">
        {grupos
          .filter((grupo) => grupo.servicos.length > 0)
          .map((grupo) => (
            <div key={grupo.categoria}>
              <h2 className="text-xl font-bold">{grupo.descricao}</h2>
              <ul className="mt-2 grid gap-2">
                {grupo.servicos.map((servico) => {
                  const marcado = selecionados.includes(servico.id);
                  return (
                    <li key={servico.id}>
                      <label
                        className={cn(
                          'flex cursor-pointer items-center gap-4 rounded-lg border bg-surface px-4 py-3 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ring',
                          marcado ? 'border-foreground bg-accent/60' : 'hover:border-input',
                        )}
                        data-testid={`opcao-servico-${servico.id}`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={marcado}
                          onChange={() => aoAlternar(servico.id)}
                          data-testid={`checkbox-servico-${servico.id}`}
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            'grid size-6 shrink-0 place-items-center rounded border-2',
                            marcado ? 'border-foreground bg-foreground text-background' : 'border-input',
                          )}
                        >
                          {marcado && <IconeCheck className="size-4" strokeWidth={3} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{servico.nome}</span>
                          {servico.descricao && (
                            <span className="block text-sm text-muted-foreground">{servico.descricao}</span>
                          )}
                        </span>
                        <span className="font-display text-2xl font-bold whitespace-nowrap">{servico.valorFormatado}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
      </div>
    </fieldset>
  );
}

// ---------------------------------------------------------------- Etapa 2

function EtapaDiaHorario({
  data,
  horario,
  aoMudarData,
  aoMudarHorario,
}: {
  data: string;
  horario: string;
  aoMudarData: (valor: string) => void;
  aoMudarHorario: (valor: string) => void;
}) {
  const hojeISO = hoje();
  const proximosDias = Array.from({ length: 14 }, (_, i) => adicionarDias(hojeISO, i));
  const outroDia = data && !proximosDias.includes(data);

  return (
    <div className="grid gap-8">
      <fieldset>
        <legend className="font-display text-3xl font-bold">Qual dia?</legend>
        <ul className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" data-testid="lista-dias">
          {proximosDias.map((dia) => {
            const marcado = data === dia;
            return (
              <li key={dia}>
                <button
                  type="button"
                  aria-pressed={marcado}
                  aria-label={`${diaDaSemana(dia)}, ${formatarDataBR(dia)}`}
                  onClick={() => aoMudarData(dia)}
                  data-testid={`dia-${dia}`}
                  className={cn(
                    'grid w-16 justify-items-center rounded-lg border px-2 py-2 transition-colors',
                    marcado ? 'border-foreground bg-foreground text-background' : 'bg-surface hover:border-input',
                  )}
                >
                  <span className="text-xs font-semibold">{dia === hojeISO ? 'hoje' : diaDaSemanaCurto(dia)}</span>
                  <span className="font-display text-3xl leading-none font-extrabold">{diaDoMes(dia)}</span>
                  <span className="text-xs">{mesCurto(dia)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 max-w-xs">
          <Field id="outro-dia" label="Ou escolha outra data">
            <Input
              id="outro-dia"
              type="date"
              min={hojeISO}
              value={outroDia ? data : ''}
              onChange={(e) => aoMudarData(e.target.value)}
              data-testid="input-outro-dia"
            />
          </Field>
        </div>
      </fieldset>

      <fieldset disabled={!data}>
        <legend className="font-display text-3xl font-bold">Que horas você prefere?</legend>
        <p className="mt-1 text-sm text-muted-foreground">
          {data
            ? `Para ${diaDaSemana(data)}, ${formatarDataBR(data)}. É só uma preferência: o Ariel confirma pelo WhatsApp.`
            : 'Escolha o dia primeiro.'}
        </p>
        <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6" data-testid="lista-horarios">
          {horariosSugeridos().map((hora) => {
            const passou = Boolean(data) && estaNoPassado(data, hora);
            const marcado = horario === hora;
            return (
              <li key={hora}>
                <button
                  type="button"
                  disabled={!data || passou}
                  aria-pressed={marcado}
                  onClick={() => aoMudarHorario(hora)}
                  data-testid={`horario-${hora.replace(':', 'h')}`}
                  className={cn(
                    'h-11 w-full rounded-md border text-sm font-semibold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-35',
                    marcado ? 'border-foreground bg-foreground text-background' : 'bg-surface hover:border-input',
                  )}
                >
                  {hora}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 max-w-xs">
          <Field id="outro-horario" label="Ou digite outro horário">
            <Input
              id="outro-horario"
              type="time"
              value={horario && !horariosSugeridos().includes(horario) ? horario : ''}
              onChange={(e) => aoMudarHorario(e.target.value)}
              data-testid="input-outro-horario"
            />
          </Field>
        </div>
      </fieldset>
    </div>
  );
}

// ---------------------------------------------------------------- Etapa 3

function EtapaDados({
  inicial,
  aoVoltar,
  aoContinuar,
}: {
  inicial: DadosCliente;
  aoVoltar: () => void;
  aoContinuar: (dados: DadosCliente) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DadosCliente>({ resolver: zodResolver(dadosClienteSchema), defaultValues: inicial });

  const campoTelefone = register('telefone');

  return (
    <form onSubmit={handleSubmit(aoContinuar)} noValidate data-testid="form-dados-cliente">
      <fieldset className="grid gap-5">
        <legend className="font-display text-3xl font-bold">Como o Ariel fala com você?</legend>
        <p className="-mt-2 text-sm text-muted-foreground">Só nome e celular. Não precisa de e-mail nem senha.</p>

        <Field id="nome" label="Seu nome" erro={errors.nome?.message}>
          <Input
            {...register('nome')}
            {...ariaCampo('nome', errors.nome?.message)}
            autoComplete="name"
            placeholder="Como você quer ser chamado"
            data-testid="input-nome"
          />
        </Field>

        <Field
          id="telefone"
          label="Celular com DDD"
          erro={errors.telefone?.message}
          dica="Use o número do seu WhatsApp."
        >
          <Input
            {...campoTelefone}
            {...ariaCampo('telefone', errors.telefone?.message, 'Use o número do seu WhatsApp.')}
            onChange={(e) => {
              e.target.value = mascararTelefone(e.target.value);
              campoTelefone.onChange(e);
            }}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="(85) 98888-7777"
            data-testid="input-telefone"
          />
        </Field>
      </fieldset>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button variant="ghost" onClick={aoVoltar} data-testid="botao-voltar">
            <IconeVoltar /> Voltar
          </Button>
          <Button type="submit" data-testid="botao-continuar">
            Revisar pedido
          </Button>
        </div>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- Etapa 4

function Linha({
  titulo,
  etapa,
  aoEditar,
  children,
}: {
  titulo: string;
  etapa: Etapa;
  aoEditar: (etapa: Etapa) => void;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-b py-4 last:border-b-0">
      <dt className="text-sm font-semibold text-muted-foreground">{titulo}</dt>
      <button
        type="button"
        onClick={() => aoEditar(etapa)}
        className="row-span-2 self-center text-sm font-semibold underline underline-offset-4 hover:text-primary"
      >
        Alterar <span className="sr-only">{titulo.toLowerCase()}</span>
      </button>
      <dd>{children}</dd>
    </div>
  );
}

function EtapaRevisao({
  escolhidos,
  total,
  data,
  horario,
  cliente,
  aoEditar,
}: {
  escolhidos: Servico[];
  total: number;
  data: string;
  horario: string;
  cliente: DadosCliente;
  aoEditar: (etapa: Etapa) => void;
}) {
  return (
    <div>
      <h2 className="font-display text-3xl font-bold">Confira seu pedido</h2>
      <dl className="mt-4 rounded-lg border bg-surface px-5" data-testid="resumo-pedido">
        <Linha titulo="Serviços" etapa={0} aoEditar={aoEditar}>
          <ul className="grid gap-1">
            {escolhidos.map((servico) => (
              <li key={servico.id} className="flex justify-between gap-4">
                <span>{servico.nome}</span>
                <span className="tabular-nums">{servico.valorFormatado}</span>
              </li>
            ))}
          </ul>
        </Linha>
        <Linha titulo="Dia e horário de preferência" etapa={1} aoEditar={aoEditar}>
          <span className="capitalize">{diaDaSemana(data)}</span>, {formatarDataBR(data)} às {horario}
        </Linha>
        <Linha titulo="Seus dados" etapa={2} aoEditar={aoEditar}>
          <span className="block">{cliente.nome}</span>
          <span className="block text-muted-foreground">{cliente.telefone}</span>
        </Linha>
      </dl>
      <p className="mt-4 flex items-baseline justify-between px-1 font-display text-3xl font-extrabold" data-testid="total-revisao">
        <span>Total</span>
        <span>{formatarMoeda(total)}</span>
      </p>
      <p className="mt-3 text-sm text-muted-foreground">
        Ao enviar, o pedido fica registrado e o WhatsApp abre com a mensagem pronta para o Ariel.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- Partes comuns

function BarraDeAcoes({
  total,
  quantidade,
  etapa,
  enviando,
  aoVoltar,
  aoContinuar,
  aoEnviar,
}: {
  total: number;
  quantidade: number;
  etapa: Etapa;
  enviando: boolean;
  aoVoltar: () => void;
  aoContinuar: () => void;
  aoEnviar: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {etapa === 0 ? (
          <p aria-live="polite" data-testid="total-parcial">
            <span className="block text-xs text-muted-foreground">
              {quantidade === 0 ? 'Nenhum serviço' : quantidade === 1 ? '1 serviço' : `${quantidade} serviços`}
            </span>
            <span className="font-display text-2xl font-extrabold">{formatarMoeda(total)}</span>
          </p>
        ) : (
          <Button variant="ghost" onClick={aoVoltar} disabled={enviando} data-testid="botao-voltar">
            <IconeVoltar /> Voltar
          </Button>
        )}

        {etapa === 3 ? (
          <Button onClick={aoEnviar} disabled={enviando} data-testid="botao-enviar-pedido">
            <IconeConversa /> {enviando ? 'Enviando...' : 'Enviar pedido pelo WhatsApp'}
          </Button>
        ) : (
          <Button onClick={aoContinuar} data-testid="botao-continuar">
            Continuar
          </Button>
        )}
      </div>
    </div>
  );
}

function ErroDoEnvio({ erro, aoCorrigir }: { erro: unknown; aoCorrigir: (etapa: Etapa) => void }) {
  const detalhes = erro instanceof ApiError ? erro.detalhes : [];
  return (
    <Alert tom="erro" titulo="O pedido não foi enviado." className="mt-5" testId="erro-envio">
      {detalhes.length > 0 ? (
        <ul className="mt-1 grid gap-1">
          {detalhes.map((detalhe) => (
            <li key={detalhe.campo + detalhe.mensagem}>
              {detalhe.mensagem}{' '}
              {ETAPA_DO_CAMPO[detalhe.campo] !== undefined && (
                <button
                  type="button"
                  className="font-semibold underline underline-offset-2"
                  onClick={() => aoCorrigir(ETAPA_DO_CAMPO[detalhe.campo])}
                >
                  Corrigir
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>{erro instanceof ApiError ? erro.message : 'Tente de novo em instantes.'}</p>
      )}
    </Alert>
  );
}

function PedidoEnviado({ pedido, aoRecomecar }: { pedido: Agendamento; aoRecomecar: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 pb-16 sm:px-6 sm:pt-16" data-testid="pedido-registrado">
      <span className="grid size-14 place-items-center rounded-full bg-success-soft text-success">
        <IconeCheck className="size-8" strokeWidth={2.5} />
      </span>
      <h1 className="mt-5 text-5xl font-extrabold sm:text-6xl">Pedido registrado</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Falta só um passo: abra o WhatsApp e envie a mensagem. O Ariel confirma o horário por lá.
      </p>

      <a
        href={pedido.whatsapp.url}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonVariants({ size: 'lg', className: 'mt-7 w-full sm:w-auto' })}
        data-testid="link-abrir-whatsapp"
      >
        <IconeConversa /> Abrir o WhatsApp
      </a>

      <figure className="mt-8">
        <figcaption className="text-sm font-semibold text-muted-foreground">Mensagem que vai para o Ariel</figcaption>
        <blockquote
          className="mt-2 rounded-lg rounded-tl-none border bg-surface px-5 py-4 whitespace-pre-line"
          data-testid="mensagem-whatsapp"
        >
          {pedido.whatsapp.mensagem}
        </blockquote>
      </figure>

      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Button variant="outline" onClick={aoRecomecar} data-testid="botao-novo-pedido">
          Fazer outro pedido
        </Button>
        <Link to="/" className="self-center font-semibold underline underline-offset-4">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
