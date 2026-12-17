import { EstadoErro } from '@/components/EstadoErro';
import { IconeConversa } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { useClientes } from '@/lib/consultas';
import { linkWhatsAppCliente } from '@/lib/formatadores';

const formatarData = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Fortaleza' });

export function ClientesPage() {
  const { data, isLoading, isError, error, refetch } = useClientes();

  return (
    <div>
      <h1 className="text-5xl font-extrabold">Clientes</h1>
      <p className="mt-1 text-muted-foreground">Quem já pediu horário pelo site. O cadastro acontece junto com o pedido.</p>

      <div className="mt-6">
        {isLoading && <Skeleton className="h-48" />}
        {isError && <EstadoErro erro={error} aoTentarDeNovo={() => refetch()} />}
        {data && data.itens.length === 0 && (
          <p className="rounded-lg border border-dashed px-5 py-10 text-center text-muted-foreground">
            Nenhum cliente ainda.
          </p>
        )}
        {data && data.itens.length > 0 && (
          <div className="overflow-x-auto rounded-lg border bg-surface">
            <table className="w-full min-w-[34rem] text-left text-sm" data-testid="tabela-clientes">
              <caption className="sr-only">Clientes cadastrados</caption>
              <thead className="border-b bg-muted/60 text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Nome</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Celular</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Primeiro pedido</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.itens.map((cliente) => (
                  <tr key={cliente.id} data-testid={`cliente-${cliente.id}`}>
                    <td className="px-4 py-3 font-semibold">{cliente.nome}</td>
                    <td className="px-4 py-3">
                      <a
                        href={linkWhatsAppCliente(cliente.telefone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-primary"
                      >
                        <IconeConversa /> {cliente.telefoneFormatado}
                      </a>
                    </td>
                    <td className="px-4 py-3 tabular-nums">{formatarData(cliente.criadoEm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
