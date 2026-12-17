import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, definirAoPerderSessao, definirToken } from './api';
import type { Usuario } from './types';

const CHAVE = 'ariel-barbeiro:sessao';

interface Sessao {
  token: string;
  usuario: Usuario;
}

interface AuthContexto {
  sessao: Sessao | null;
  entrar: (usuario: string, senha: string) => Promise<void>;
  sair: () => void;
}

const Contexto = createContext<AuthContexto | null>(null);

function lerSessaoSalva(): Sessao | null {
  try {
    const texto = localStorage.getItem(CHAVE);
    return texto ? (JSON.parse(texto) as Sessao) : null;
  } catch {
    return null;
  }
}

function salvarSessao(sessao: Sessao | null) {
  try {
    if (sessao) localStorage.setItem(CHAVE, JSON.stringify(sessao));
    else localStorage.removeItem(CHAVE);
  } catch {
    // Navegador sem armazenamento: a sessão vale só enquanto a página estiver aberta.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(() => {
    const salva = lerSessaoSalva();
    definirToken(salva?.token ?? null);
    return salva;
  });

  const sair = useCallback(() => {
    definirToken(null);
    salvarSessao(null);
    setSessao(null);
  }, []);

  const entrar = useCallback(async (usuario: string, senha: string) => {
    const resposta = await api.login(usuario, senha);
    const nova = { token: resposta.token, usuario: resposta.usuario };
    definirToken(nova.token);
    salvarSessao(nova);
    setSessao(nova);
  }, []);

  // Token expirado ou inválido em qualquer chamada: volta para o login.
  useEffect(() => {
    definirAoPerderSessao(sair);
    return () => definirAoPerderSessao(null);
  }, [sair]);

  const valor = useMemo(() => ({ sessao, entrar, sair }), [sessao, entrar, sair]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return contexto;
}
