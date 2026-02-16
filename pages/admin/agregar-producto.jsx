/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/agregar-producto
 * =========================================
 * Página administrativa para agregar productos.
 * SOLO accesible por usuarios con rol de administrador.
 */

import AgregarProductoPage from '../../src/features/administracionBD/view/pages/AgregarProductoPage';
import AdminRoute from '../../components/AdminRoute';

export default function AgregarProducto() {
  return (
    <AdminRoute>
      <AgregarProductoPage />
    </AdminRoute>
  );
}
