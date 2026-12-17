// Formatos das respostas da API (ver docs/swagger.json no backend).

export type CategoriaServico = 'corte' | 'barba' | 'extra';
export type CategoriaFoto = 'espaco' | 'cortes';
export type StatusAgendamento = 'pendente' | 'confirmado' | 'cancelado';

export interface Lista<T> {
  total: number;
  itens: T[];
}

export interface Servico {
  id: number;
  nome: string;
  descricao: string;
  categoria: CategoriaServico;
  categoriaDescricao: string;
  valor: number;
  valorFormatado: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CategoriaComServicos {
  categoria: CategoriaServico;
  descricao: string;
  servicos: Servico[];
}

export interface Foto {
  id: number;
  categoria: CategoriaFoto;
  categoriaDescricao: string;
  url: string;
  descricao: string;
  criadoEm: string;
}

export interface Cliente {
  id: number;
  nome: string;
  telefone: string;
  telefoneFormatado: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ServicoDoAgendamento {
  id: number;
  nome: string;
  categoria: CategoriaServico;
  valor: number;
  valorFormatado: string;
}

export interface Agendamento {
  id: number;
  cliente: Cliente;
  servicos: ServicoDoAgendamento[];
  valorTotal: number;
  valorTotalFormatado: string;
  data: string;
  horario: string;
  status: StatusAgendamento;
  whatsapp: { numero: string; mensagem: string; url: string };
  criadoEm: string;
  atualizadoEm: string;
}

export interface Usuario {
  id: number;
  nome: string;
  usuario: string;
  perfil: 'admin';
}

export interface LoginResposta {
  token: string;
  tipo: 'Bearer';
  expiraEm: string;
  usuario: Usuario;
}

export interface NovoAgendamento {
  nome: string;
  telefone: string;
  servicoIds: number[];
  data: string;
  horario: string;
}

export interface DadosServico {
  nome: string;
  categoria: CategoriaServico;
  valor: number;
  descricao?: string;
}

export interface DadosFoto {
  categoria: CategoriaFoto;
  url: string;
  descricao?: string;
}

export interface DetalheErro {
  campo: string;
  mensagem: string;
}
