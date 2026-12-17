import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { mensagemDoErro } from '@/components/EstadoErro';
import { Marca } from '@/components/Marca';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, ariaCampo } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth';
import { loginSchema, type DadosLogin } from '@/lib/validacoes';

export function LoginPage() {
  const { sessao, entrar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as { de?: string } | null)?.de ?? '/admin';
  const [erro, setErro] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DadosLogin>({ resolver: zodResolver(loginSchema), defaultValues: { usuario: '', senha: '' } });

  if (sessao) return <Navigate to={destino} replace />;

  async function aoEnviar(dados: DadosLogin) {
    setErro(null);
    try {
      await entrar(dados.usuario, dados.senha);
      navigate(destino, { replace: true });
    } catch (falha) {
      setErro(mensagemDoErro(falha));
    }
  }

  return (
    <div className="letterboard grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Marca claro className="mb-6" />
        <form
          onSubmit={handleSubmit(aoEnviar)}
          noValidate
          className="grid gap-5 rounded-xl bg-background p-6 text-foreground shadow-xl sm:p-8"
          data-testid="form-login"
        >
          <div>
            <h1 className="text-4xl font-extrabold">Entrar no painel</h1>
            <p className="mt-1 text-sm text-muted-foreground">Acesso só para o barbeiro.</p>
          </div>

          {erro && (
            <Alert tom="erro" testId="erro-login">
              {erro}
            </Alert>
          )}

          <Field id="usuario" label="Usuário" erro={errors.usuario?.message}>
            <Input
              {...register('usuario')}
              {...ariaCampo('usuario', errors.usuario?.message)}
              autoComplete="username"
              autoCapitalize="none"
              data-testid="input-usuario"
            />
          </Field>
          <Field id="senha" label="Senha" erro={errors.senha?.message}>
            <Input
              {...register('senha')}
              {...ariaCampo('senha', errors.senha?.message)}
              type="password"
              autoComplete="current-password"
              data-testid="input-senha"
            />
          </Field>

          <Button type="submit" disabled={isSubmitting} data-testid="botao-entrar">
            {isSubmitting ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>
        <Link to="/" className="mt-6 inline-block text-sm text-chalk/80 underline underline-offset-4 hover:text-chalk">
          Voltar para o site
        </Link>
      </div>
    </div>
  );
}
