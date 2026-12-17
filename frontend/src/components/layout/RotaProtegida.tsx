import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '@/lib/auth';

/** Sem login, manda para /admin/login e volta para a página pedida depois. */
export function RotaProtegida({ children }: { children: ReactNode }) {
  const { sessao } = useAuth();
  const location = useLocation();
  if (!sessao) return <Navigate to="/admin/login" replace state={{ de: location.pathname }} />;
  return <>{children}</>;
}
