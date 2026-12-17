import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';

export function NaoEncontradaPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 sm:px-6" data-testid="pagina-nao-encontrada">
      <h1 className="text-6xl font-extrabold">Página não encontrada</h1>
      <p className="mt-4 text-lg text-muted-foreground">O endereço pode estar errado ou a página mudou de lugar.</p>
      <Link to="/" className={buttonVariants({ className: 'mt-8' })}>
        Ir para o início
      </Link>
    </div>
  );
}
