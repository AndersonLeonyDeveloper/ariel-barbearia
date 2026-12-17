import { ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';
import { IconeRecarregar } from './icons';
import { Button } from './ui/button';

interface EstadoErroProps {
  erro: unknown;
  aoTentarDeNovo?: () => void;
  className?: string;
  claro?: boolean;
}

export function mensagemDoErro(erro: unknown) {
  if (erro instanceof ApiError) return erro.message;
  return 'Algo deu errado. Tente de novo em instantes.';
}

export function EstadoErro({ erro, aoTentarDeNovo, className, claro }: EstadoErroProps) {
  return (
    <div role="alert" className={cn('grid justify-items-start gap-3 text-sm', className)} data-testid="estado-erro">
      <p className={cn(claro ? 'text-chalk' : 'text-foreground')}>{mensagemDoErro(erro)}</p>
      {aoTentarDeNovo && (
        <Button variant={claro ? 'secondary' : 'outline'} size="sm" onClick={aoTentarDeNovo} className={cn(claro && 'bg-chalk text-navy')}>
          <IconeRecarregar /> Tentar de novo
        </Button>
      )}
    </div>
  );
}
