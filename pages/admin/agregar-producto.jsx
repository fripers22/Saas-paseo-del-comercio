/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/agregar-producto
 * =========================================
 * Página administrativa para agregar productos.
 * SOLO accesible por usuarios con rol de administrador.
 */

import AdminRoute from '../../components/AdminRoute';
import dynamic from 'next/dynamic';

const AgregarProductoPage = dynamic(
  () => import('../../src/features/administracionBD/view/pages/AgregarProductoPage'),
  { ssr: false }
);

export default function AgregarProducto() {
  return (
    <AdminRoute>
      <AgregarProductoPage />
    </AdminRoute>
  );
}
