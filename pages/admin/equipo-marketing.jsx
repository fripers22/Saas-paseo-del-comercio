/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/equipo-marketing
 * =========================================
 * 
 * Página administrativa para gestionar equipo de marketing.
 * Permite crear, editar y eliminar miembros del equipo.
 * SOLO accesible por usuarios con rol de administrador.
 */

import AdminRoute from '../../components/AdminRoute';
import AdminEquipoMarketingPage from '../../src/features/equipo_marketing/pages/AdminEquipoMarketingPage';

export default function GestionarEquipoMarketing() {
  return (
    <AdminRoute>
      <AdminEquipoMarketingPage />
    </AdminRoute>
  );
}
