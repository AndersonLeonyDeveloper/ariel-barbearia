import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { EstadoErro, mensagemDoErro } from '@/components/EstadoErro';
import { FotoComReserva } from '@/components/FotoComReserva';
import { IconeLixeira } from '@/components/icons';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, ariaCampo } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api';
import { useCriarFoto, useFotos, useRemoverFoto } from '@/lib/consultas';
import type { CategoriaFoto, Foto } from '@/lib/types';
import { fotoSchema, type FormFoto } from '@/lib/validacoes';

const GALERIAS: { valor: CategoriaFoto; rotulo: string }[] = [
  { valor: 'cortes', rotulo: 'Fotos dos cortes' },
  { valor: 'espaco', rotulo: 'Fotos do espaço' },
];

export function FotosPage() {
  const { data, isLoading, isError, error, refetch } = useFotos();
  const [aviso, setAviso] = useState<string | null>(null);

  return (
    <div>
      <h1 className="text-5xl font-extrabold">Fotos</h1>
      <p className="mt-1 text-muted-foreground">As fotos aparecem na galeria do site, separadas entre cortes e espaço.</p>

      <FormularioFoto aoAdicionar={() => setAviso('Foto adicionada.')} />

      {aviso && (
        <Alert tom="sucesso" className="mt-5" testId="aviso-fotos">
          {aviso}
        </Alert>
      )}

      <div className="mt-8">
        {isLoading && <Skeleton className="h-64" />}
        {isError && <EstadoErro erro={error} aoTentarDeNovo={() => refetch()} />}
        {data && (
          <div className="grid gap-8">
            {GALERIAS.map(({ valor, rotulo }) => {
              const fotos = data.itens.filter((foto) => foto.categoria === valor);
              return (
                <section key={valor} aria-labelledby={`galeria-${valor}`}>
                  <h2 id={`galeria-${valor}`} className="text-2xl font-bold">
                    {rotulo} <span className="font-sans text-base font-normal text-muted-foreground">({fotos.length})</span>
                  </h2>
                  {fotos.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">Nenhuma foto nesta galeria.</p>
                  ) : (
                    <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {fotos.map((foto) => (
                        <CartaoFoto key={foto.id} foto={foto} aoRemover={() => setAviso('Foto removida.')} />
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

function CartaoFoto({ foto, aoRemover }: { foto: Foto; aoRemover: () => void }) {
  const remover = useRemoverFoto();
  const [confirmando, setConfirmando] = useState(false);

  return (
    <li className="grid gap-2" data-testid={`cartao-foto-${foto.id}`}>
      <FotoComReserva url={foto.url} descricao={foto.descricao} className="aspect-square w-full rounded-lg" />
      <p className="truncate text-sm" title={foto.descricao || foto.url}>
        {foto.descricao || <span className="text-muted-foreground">Sem descrição</span>}
      </p>
      {remover.isError && <p className="text-sm text-danger">{mensagemDoErro(remover.error)}</p>}
      {confirmando ? (
        <div className="flex gap-1">
          <Button
            variant="danger"
            size="sm"
            disabled={remover.isPending}
            onClick={() => remover.mutate(foto.id, { onSuccess: aoRemover })}
            data-testid={`confirmar-remover-foto-${foto.id}`}
          >
            Remover
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirmando(false)}>
            Manter
          </Button>
        </div>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setConfirmando(true)} data-testid={`remover-foto-${foto.id}`}>
          <IconeLixeira /> Remover
        </Button>
      )}
    </li>
  );
}

function FormularioFoto({ aoAdicionar }: { aoAdicionar: () => void }) {
  const criar = useCriarFoto();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormFoto>({
    resolver: zodResolver(fotoSchema),
    defaultValues: { categoria: 'cortes', url: '', descricao: '' },
  });

  const erroApi = criar.error instanceof ApiError ? criar.error : null;
  const erroDe = (campo: keyof FormFoto) => errors[campo]?.message ?? erroApi?.doCampo(campo);

  return (
    <form
      onSubmit={handleSubmit((dados) =>
        criar.mutate(dados, {
          onSuccess: () => {
            reset({ categoria: dados.categoria, url: '', descricao: '' });
            aoAdicionar();
          },
        }),
      )}
      noValidate
      className="mt-6 grid gap-4 rounded-lg border bg-surface p-5 sm:p-6"
      data-testid="form-foto"
    >
      <h2 className="text-2xl font-bold">Adicionar foto</h2>
      {criar.isError && !erroApi?.detalhes.length && (
        <Alert tom="erro" testId="erro-form-foto">
          {mensagemDoErro(criar.error)}
        </Alert>
      )}
      <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <Field id="foto-categoria" label="Galeria" erro={erroDe('categoria')}>
          <Select {...register('categoria')} {...ariaCampo('foto-categoria', erroDe('categoria'))} data-testid="select-foto-categoria">
            {GALERIAS.map(({ valor, rotulo }) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          id="foto-url"
          label="Endereço da foto"
          erro={erroDe('url')}
          dica="Link público da imagem, começando com https://"
        >
          <Input
            {...register('url')}
            {...ariaCampo('foto-url', erroDe('url'), 'Link público da imagem, começando com https://')}
            type="url"
            placeholder="https://"
            data-testid="input-foto-url"
          />
        </Field>
      </div>
      <Field id="foto-descricao" label="Descrição (opcional)" erro={erroDe('descricao')}>
        <Input
          {...register('descricao')}
          {...ariaCampo('foto-descricao', erroDe('descricao'))}
          placeholder="Ex.: degradê com risco"
          data-testid="input-foto-descricao"
        />
      </Field>
      <div>
        <Button type="submit" disabled={criar.isPending} data-testid="botao-adicionar-foto">
          {criar.isPending ? 'Adicionando...' : 'Adicionar foto'}
        </Button>
      </div>
    </form>
  );
}
