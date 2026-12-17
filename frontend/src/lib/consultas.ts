import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import type { CategoriaFoto, DadosFoto, DadosServico, NovoAgendamento, StatusAgendamento } from './types';

export const chaves = {
  servicosPorCategoria: ['servicos', 'categorias'] as const,
  servicos: ['servicos', 'lista'] as const,
  fotos: (categoria?: CategoriaFoto) => ['fotos', categoria ?? 'todas'] as const,
  clientes: ['clientes'] as const,
  agendamentos: (status?: StatusAgendamento) => ['agendamentos', status ?? 'todos'] as const,
};

// ---------- Site ----------

export const useServicosPorCategoria = () =>
  useQuery({ queryKey: chaves.servicosPorCategoria, queryFn: api.servicosPorCategoria });

export const useFotos = (categoria?: CategoriaFoto) =>
  useQuery({ queryKey: chaves.fotos(categoria), queryFn: () => api.fotos(categoria) });

export const useCriarAgendamento = () =>
  useMutation({ mutationFn: (dados: NovoAgendamento) => api.criarAgendamento(dados) });

// ---------- Painel ----------

export const useServicos = () => useQuery({ queryKey: chaves.servicos, queryFn: api.servicos });

export const useClientes = () => useQuery({ queryKey: chaves.clientes, queryFn: api.clientes });

export const useAgendamentos = (status?: StatusAgendamento) =>
  useQuery({ queryKey: chaves.agendamentos(status), queryFn: () => api.agendamentos({ status }) });

export function useMudarStatus() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: StatusAgendamento }) => api.mudarStatus(id, status),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['agendamentos'] }),
  });
}

export function useSalvarServico() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }: { id?: number; dados: DadosServico }) =>
      id ? api.atualizarServico(id, dados) : api.criarServico(dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['servicos'] }),
  });
}

export function useRemoverServico() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.removerServico(id),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['servicos'] }),
  });
}

export function useCriarFoto() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (dados: DadosFoto) => api.criarFoto(dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['fotos'] }),
  });
}

export function useRemoverFoto() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.removerFoto(id),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['fotos'] }),
  });
}
