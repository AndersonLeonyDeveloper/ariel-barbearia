import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { EstadoErro, mensagemDoErro } from '@/components/EstadoErro';
import { IconeLapis, IconeLixeira, IconeMais } from '@/components/icons';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, ariaCampo } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/lib/api';
import { useRemoverServico, useSalvarServico, useServicos } from '@/lib/consultas';
import type { CategoriaServico, Servico } from '@/lib/types';
import { servicoSchema, type FormServico } from '@/lib/validacoes';

const CATEGORIAS: { valor: CategoriaServico; rotulo: string }[] = [
  { valor: 'corte', rotulo: 'Corte de cabelo' },
  { valor: 'barba', rotulo: 'Barba' },
  { valor: 'extra', rotulo: 'Serviços extras' },
];

type Edicao = { modo: 'novo' } | { modo: 'editar'; servico: Servico } | null;

export function ServicosPage() {
  const { data, isLoading, isError, error, refetch } = useServicos();
  const [edicao, setEdicao] = useState<Edicao>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl font-extrabold">Serviços e valores</h1>
          <p className="mt-1 text-muted-foreground">O que estiver aqui aparece na tabela de preços do site.</p>
        </div>
        {!edicao && (
          <Button onClick={() => { setAviso(null); setEdicao({ modo: 'novo' }); }} data-testid="botao-novo-servico">
            <IconeMais /> Novo serviço
          </Button>
        )}
      </div>

      {aviso && (
        <Alert tom="sucesso" className="mt-5" testId="aviso-servicos">
          {aviso}
        </Alert>
      )}

      {edicao && (
        <FormularioServico
          key={edicao.modo === 'editar' ? edicao.servico.id : 'novo'}
          servico={edicao.modo === 'editar' ? edicao.servico : undefined}
          aoFechar={() => setEdicao(null)}
          aoSalvar={(nome, novo) => {
            setEdicao(null);
            setAviso(novo ? `Serviço "${nome}" adicionado.` : `Serviço "${nome}" salvo.`);
          }}
        />
      )}

      <div className="mt-8">
        {isLoading && <Skeleton className="h-64" />}
        {isError && <EstadoErro erro={error} aoTentarDeNovo={() => refetch()} />}
        {data && (
          <div className="grid gap-8">
            {CATEGORIAS.map(({ valor, rotulo }) => {
              const servicos = data.itens.filter((servico) => servico.categoria === valor);
              return (
                <section key={valor} aria-labelledby={`cat-${valor}`}>
                  <h2 id={`cat-${valor}`} className="text-2xl font-bold">
                    {rotulo}
                  </h2>
                  {servicos.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">Nenhum serviço nesta categoria.</p>
                  ) : (
                    <ul className="mt-2 divide-y rounded-lg border bg-surface">
                      {servicos.map((servico) => (
                        <LinhaServico
                          key={servico.id}
                          servico={servico}
                          aoEditar={() => { setAviso(null); setEdicao({ modo: 'editar', servico }); }}
                          aoRemover={() => setAviso(`Serviço "${servico.nome}" removido.`)}
                        />
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function LinhaServico({ servico, aoEditar, aoRemover }: { servico: Servico; aoEditar: () => void; aoRemover: () => void }) {
  const remover = useRemoverServico();
  const [confirmando, setConfirmando] = useState(false);

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3" data-testid={`linha-servico-${servico.id}`}>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{servico.nome}</p>
        {servico.descricao && <p className="text-sm text-muted-foreground">{servico.descricao}</p>}
        {remover.isError && <p className="text-sm text-danger">{mensagemDoErro(remover.error)}</p>}
      </div>
      <span className="font-display text-2xl font-bold">{servico.valorFormatado}</span>
      <div className="flex gap-1">
        {confirmando ? (
          <>
            <Button
              variant="danger"
              size="sm"
              disabled={remover.isPending}
              onClick={() => remover.mutate(servico.id, { onSuccess: aoRemover })}
              data-testid={`confirmar-remover-servico-${servico.id}`}
            >
              Remover
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmando(false)}>
              Manter
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="icon" onClick={aoEditar} aria-label={`Editar ${servico.nome}`} data-testid={`editar-servico-${servico.id}`}>
              <IconeLapis />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setConfirmando(true)}
              aria-label={`Remover ${servico.nome}`}
              data-testid={`remover-servico-${servico.id}`}
            >
              <IconeLixeira />
            </Button>
          </>
        )}
      </div>
    </li>
  );
}

function FormularioServico({
  servico,
  aoFechar,
  aoSalvar,
}: {
  servico?: Servico;
  aoFechar: () => void;
  aoSalvar: (nome: string, novo: boolean) => void;
}) {
  const salvar = useSalvarServico();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormServico>({
    resolver: zodResolver(servicoSchema),
    defaultValues: {
      nome: servico?.nome ?? '',
      categoria: servico?.categoria ?? 'corte',
      valor: servico ? servico.valor.toFixed(2).replace('.', ',') : '',
      descricao: servico?.descricao ?? '',
    },
  });

  const erroApi = salvar.error instanceof ApiError ? salvar.error : null;
  const erroDe = (campo: keyof FormServico) => errors[campo]?.message ?? erroApi?.doCampo(campo);

  function aoEnviar(dados: FormServico) {
    salvar.mutate(
      {
        id: servico?.id,
        dados: {
          nome: dados.nome,
          categoria: dados.categoria,
          valor: Number(dados.valor.replace(',', '.')),
          descricao: dados.descricao,
        },
      },
      { onSuccess: (salvo) => aoSalvar(salvo.nome, !servico) },
    );
  }

  return (
    <form
      onSubmit={handleSubmit(aoEnviar)}
      noValidate
      className="mt-6 grid gap-5 rounded-lg border-2 border-foreground bg-surface p-5 sm:p-6"
      data-testid="form-servico"
    >
      <h2 className="text-3xl font-bold">{servico ? `Editar ${servico.nome}` : 'Novo serviço'}</h2>

      {salvar.isError && (
        <Alert tom="erro" testId="erro-form-servico">
          {mensagemDoErro(salvar.error)}
        </Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-[2fr_1.3fr_1fr]">
        <Field id="servico-nome" label="Nome" erro={erroDe('nome')}>
          <Input {...register('nome')} {...ariaCampo('servico-nome', erroDe('nome'))} data-testid="input-servico-nome" />
        </Field>
        <Field id="servico-categoria" label="Categoria" erro={erroDe('categoria')}>
          <Select {...register('categoria')} {...ariaCampo('servico-categoria', erroDe('categoria'))} data-testid="select-servico-categoria">
            {CATEGORIAS.map(({ valor, rotulo }) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="servico-valor" label="Valor (R$)" erro={erroDe('valor')}>
          <Input
            {...register('valor')}
            {...ariaCampo('servico-valor', erroDe('valor'))}
            inputMode="decimal"
            placeholder="35,00"
            data-testid="input-servico-valor"
          />
        </Field>
      </div>
      <Field id="servico-descricao" label="Descrição (opcional)" erro={erroDe('descricao')}>
        <Textarea
          {...register('descricao')}
          {...ariaCampo('servico-descricao', erroDe('descricao'))}
          rows={2}
          data-testid="input-servico-descricao"
        />
      </Field>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={salvar.isPending} data-testid="botao-salvar-servico">
          {salvar.isPending ? 'Salvando...' : servico ? 'Salvar alterações' : 'Adicionar serviço'}
        </Button>
        <Button variant="ghost" onClick={aoFechar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
