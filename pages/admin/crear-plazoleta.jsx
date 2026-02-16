/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/crear-plazoleta
 * =========================================
 * 
 * Página administrativa para crear nuevas plazoletas con imágenes.
 * SOLO accesible por usuarios con rol de administrador.
 */

import { AgregarPlazoletaPage } from '@/features/administracionBD';
import AdminRoute from '../../components/AdminRoute';

export default function CrearPlazoleta() {
  return (
    <AdminRoute>
      <AgregarPlazoletaPage />
    </AdminRoute>
  );
}

