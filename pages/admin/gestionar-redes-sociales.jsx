/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/gestionar-redes-sociales
 * =========================================
 * 
 * Página administrativa para gestionar redes sociales de la empresa.
 * Permite crear, editar y eliminar redes sociales con iconos personalizados.
 * SOLO accesible por usuarios con rol de administrador.
 */

import AdminRoute from '../../components/AdminRoute';
import dynamic from 'next/dynamic';

const GestionarRedesSocialesPage = dynamic(
  () => import('@/features/administracionBD').then((mod) => ({ default: mod.GestionarRedesSocialesPage })),
  { ssr: false }
);

export default function GestionarRedesSociales() {
  return (
    <AdminRoute>
      <GestionarRedesSocialesPage />
    </AdminRoute>
  );
}
