/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/gestionar-redes-sociales
 * =========================================
 * 
 * Página administrativa para gestionar redes sociales de la empresa.
 * Permite crear, editar y eliminar redes sociales con iconos personalizados.
 * SOLO accesible por usuarios con rol de administrador.
 */

import { GestionarRedesSocialesPage } from '@/features/administracionBD';
import AdminRoute from '../../components/AdminRoute';

export default function GestionarRedesSociales() {
  return (
    <AdminRoute>
      <GestionarRedesSocialesPage />
    </AdminRoute>
  );
}
