import { NavLink, Outlet } from 'react-router';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { IconeSair } from '../icons';
import { Marca } from '../Marca';
import { Button } from '../ui/button';

const SECOES = [
  { para: '/admin', rotulo: 'Pedidos', fim: true },
  { para: '/admin/servicos', rotulo: 'Serviços', fim: false },
  { para: '/admin/fotos', rotulo: 'Fotos', fim: false },
  { para: '/admin/clientes', rotulo: 'Clientes', fim: false },
];

export function AdminLayout() {
  const { sessao, sair } = useAuth();

  return (
    <div className="min-h-dvh">
      <header className="letterboard">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Marca claro />
            <span className="rounded-full border border-chalk/30 px-2.5 py-0.5 text-xs font-semibold text-chalk/85">Painel</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-chalk/85">
            <span className="hidden sm:inline" data-testid="usuario-logado">
              {sessao?.usuario.nome}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={sair}
              className="text-chalk hover:bg-chalk/10"
              data-testid="botao-sair"
            >
              <IconeSair /> Sair
            </Button>
          </div>
        </div>
        <nav aria-label="Seções do painel" className="mx-auto mt-3 max-w-6xl overflow-x-auto px-4 sm:px-6">
          <ul className="flex gap-1">
            {SECOES.map((secao) => (
              <li key={secao.para}>
                <NavLink
                  to={secao.para}
                  end={secao.fim}
                  data-testid={`menu-${secao.rotulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-t-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors',
                      isActive ? 'bg-background text-foreground' : 'text-chalk/80 hover:bg-chalk/10 hover:text-chalk',
                    )
                  }
                >
                  {secao.rotulo}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
