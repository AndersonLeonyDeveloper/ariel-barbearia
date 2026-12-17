import { Route, Routes } from 'react-router';
import { AdminLayout } from './components/layout/AdminLayout';
import { RotaProtegida } from './components/layout/RotaProtegida';
import { SiteLayout } from './components/layout/SiteLayout';
import { ClientesPage } from './pages/admin/ClientesPage';
import { FotosPage } from './pages/admin/FotosPage';
import { LoginPage } from './pages/admin/LoginPage';
import { PedidosPage } from './pages/admin/PedidosPage';
import { ServicosPage } from './pages/admin/ServicosPage';
import { AgendarPage } from './pages/site/AgendarPage';
import { InicioPage } from './pages/site/InicioPage';
import { NaoEncontradaPage } from './pages/site/NaoEncontradaPage';

export function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<InicioPage />} />
        <Route path="agendar" element={<AgendarPage />} />
        <Route path="*" element={<NaoEncontradaPage />} />
      </Route>

      <Route path="admin/login" element={<LoginPage />} />
      <Route
        path="admin"
        element={
          <RotaProtegida>
            <AdminLayout />
          </RotaProtegida>
        }
      >
        <Route index element={<PedidosPage />} />
        <Route path="servicos" element={<ServicosPage />} />
        <Route path="fotos" element={<FotosPage />} />
        <Route path="clientes" element={<ClientesPage />} />
      </Route>
    </Routes>
  );
}
