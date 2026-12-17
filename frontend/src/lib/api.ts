import type {
  Agendamento,
  CategoriaComServicos,
  CategoriaFoto,
  Cliente,
  DadosFoto,
  DadosServico,
  DetalheErro,
  Foto,
  Lista,
  LoginResposta,
  NovoAgendamento,
  Servico,
  StatusAgendamento,
  Usuario,
} from './types';

const BASE_URL = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '');

/** Erro vindo da API, já no formato { erro, detalhes, requestId }. */
export class ApiError extends Error {
  status: number;
  detalhes: DetalheErro[];
  requestId?: string;

  constructor(status: number, mensagem: string, detalhes: DetalheErro[] = [], requestId?: string) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.detalhes = detalhes;
    this.requestId = requestId;
  }

  /** Mensagem do campo, se a API apontou um erro nele. */
  doCampo(campo: string) {
    return this.detalhes.find((detalhe) => detalhe.campo === campo)?.mensagem;
  }
}

let tokenAtual: string | null = null;
let aoPerderSessao: (() => void) | null = null;

export function definirToken(token: string | null) {
  tokenAtual = token;
}

export function definirAoPerderSessao(callback: (() => void) | null) {
  aoPerderSessao = callback;
}

interface Opcoes {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  autenticado?: boolean;
}

async function requisicao<T>(caminho: string, { method = 'GET', body, autenticado = false }: Opcoes = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (autenticado && tokenAtual) headers.Authorization = `Bearer ${tokenAtual}`;

  let resposta: Response;
  try {
    resposta = await fetch(`${BASE_URL}${caminho}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.');
  }

  if (resposta.status === 204) return undefined as T;

  const texto = await resposta.text();
  let dados: unknown = null;
  try {
    dados = texto ? JSON.parse(texto) : null;
  } catch {
    dados = null;
  }

  if (!resposta.ok) {
    const corpo = (dados ?? {}) as { erro?: string; detalhes?: DetalheErro[]; requestId?: string };
    if (resposta.status === 401 && autenticado) aoPerderSessao?.();
    throw new ApiError(
      resposta.status,
      corpo.erro ?? `O servidor respondeu com erro ${resposta.status}.`,
      corpo.detalhes ?? [],
      corpo.requestId ?? resposta.headers.get('X-Request-Id') ?? undefined,
    );
  }

  return dados as T;
}

const comFiltros = (filtros: Record<string, string | number | undefined>) => {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== '') params.set(chave, String(valor));
  });
  const texto = params.toString();
  return texto ? `?${texto}` : '';
};

export const api = {
  // Público
  servicosPorCategoria: () => requisicao<CategoriaComServicos[]>('/servicos/categorias'),
  fotos: (categoria?: CategoriaFoto) => requisicao<Lista<Foto>>(`/fotos${comFiltros({ categoria })}`),
  criarAgendamento: (dados: NovoAgendamento) =>
    requisicao<Agendamento>('/agendamentos', { method: 'POST', body: dados }),

  // Administrador
  login: (usuario: string, senha: string) =>
    requisicao<LoginResposta>('/auth/login', { method: 'POST', body: { usuario, senha } }),
  eu: () => requisicao<Usuario>('/auth/me', { autenticado: true }),

  servicos: () => requisicao<Lista<Servico>>('/servicos'),
  criarServico: (dados: DadosServico) =>
    requisicao<Servico>('/servicos', { method: 'POST', body: dados, autenticado: true }),
  atualizarServico: (id: number, dados: DadosServico) =>
    requisicao<Servico>(`/servicos/${id}`, { method: 'PUT', body: dados, autenticado: true }),
  removerServico: (id: number) => requisicao<void>(`/servicos/${id}`, { method: 'DELETE', autenticado: true }),

  criarFoto: (dados: DadosFoto) => requisicao<Foto>('/fotos', { method: 'POST', body: dados, autenticado: true }),
  removerFoto: (id: number) => requisicao<void>(`/fotos/${id}`, { method: 'DELETE', autenticado: true }),

  clientes: () => requisicao<Lista<Cliente>>('/clientes', { autenticado: true }),

  agendamentos: (filtros: { status?: StatusAgendamento; data?: string } = {}) =>
    requisicao<Lista<Agendamento>>(`/agendamentos${comFiltros(filtros)}`, { autenticado: true }),
  mudarStatus: (id: number, status: StatusAgendamento) =>
    requisicao<Agendamento>(`/agendamentos/${id}/status`, { method: 'PATCH', body: { status }, autenticado: true }),
};
