/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/gestionar-contactos
 * =========================================
 * 
 * Página administrativa para gestionar contactos de la empresa.
 * Permite crear, editar y eliminar información de contacto.
 * SOLO accesible por usuarios con rol de administrador.
 */

import AdminRoute from '../../components/AdminRoute';
import dynamic from 'next/dynamic';

const GestionarContactosPage = dynamic(
  () => import('@/features/administracionBD').then((mod) => ({ default: mod.GestionarContactosPage })),
  { ssr: false }
);

export default function GestionarContactos() {
  return (
    <AdminRoute>
      <GestionarContactosPage />
    </AdminRoute>
  );
}
