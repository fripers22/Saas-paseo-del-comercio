/**
 * =========================================
 * RUTA ADMIN PROTEGIDA: /admin/gestionar-contactos
 * =========================================
 * 
 * Página administrativa para gestionar contactos de la empresa.
 * Permite crear, editar y eliminar información de contacto.
 * SOLO accesible por usuarios con rol de administrador.
 */

import { GestionarContactosPage } from '@/features/administracionBD';
import AdminRoute from '../../components/AdminRoute';

export default function GestionarContactos() {
  return (
    <AdminRoute>
      <GestionarContactosPage />
    </AdminRoute>
  );
}
