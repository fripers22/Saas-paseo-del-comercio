/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/crear-plazoleta
 * =========================================
 * 
 * Página administrativa para crear nuevas plazoletas con imágenes.
 * SOLO accesible por usuarios con rol de administrador.
 */

import AdminRoute from '../../components/AdminRoute';
import dynamic from 'next/dynamic';

const AgregarPlazoletaPage = dynamic(
  () => import('@/features/administracionBD').then((mod) => ({ default: mod.AgregarPlazoletaPage })),
  { ssr: false }
);

export default function CrearPlazoleta() {
  return (
    <AdminRoute>
      <AgregarPlazoletaPage />
    </AdminRoute>
  );
}

