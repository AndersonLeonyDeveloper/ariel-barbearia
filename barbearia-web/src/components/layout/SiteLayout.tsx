import { Link, Outlet } from 'react-router';
import { Marca } from '../Marca';
import { buttonVariants } from '../ui/button';

export function SiteLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>
      <header className="sticky top-0 z-30 border-b bg-background/92 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="Ariel Barbeiro, página inicial" data-testid="link-inicio">
            <Marca />
          </Link>
          <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
            <a href="/#valores" className="hidden rounded-md px-3 py-2 text-sm font-semibold hover:bg-muted sm:inline-block">
              Valores
            </a>
            <a href="/#fotos" className="hidden rounded-md px-3 py-2 text-sm font-semibold hover:bg-muted sm:inline-block">
              Fotos
            </a>
            <Link to="/agendar" className={buttonVariants({ size: 'sm' })} data-testid="botao-agendar-topo">
              Agendar horário
            </Link>
          </nav>
        </div>
      </header>

      <main id="conteudo" className="flex-1">
        <Outlet />
      </main>

      <footer className="letterboard mt-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div className="grid gap-3">
            <Marca claro />
            <p className="max-w-sm text-sm text-chalk/80">
              Os horários são combinados pelo WhatsApp: você manda o pedido pelo site e o Ariel confirma com você.
            </p>
          </div>
          <Link to="/admin" className="text-sm text-chalk/70 underline underline-offset-4 hover:text-chalk">
            Área do barbeiro
          </Link>
        </div>
      </footer>
    </div>
  );
}
