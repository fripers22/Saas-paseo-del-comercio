/**
 * =========================================
 * API: EQUIPO MARKETING - MIEMBRO INDIVIDUAL
 * =========================================
 * 
 * Endpoints para obtener, actualizar y eliminar un miembro específico
 * 
 * @route GET /api/equipo-marketing/members/[id] - Obtener miembro
 * @route PUT /api/equipo-marketing/members/[id] - Actualizar (admin)
 * @route DELETE /api/equipo-marketing/members/[id] - Eliminar (admin)
 */

import { getAuth } from '@clerk/nextjs/server';
import {
  obtenerMiembro,
  actualizarMiembroEquipo,
  eliminarMiembroEquipo,
} from '@/backend/supabase/services/equipo_marketing/equipoMarketing.service';

export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({
      success: false,
      error: 'ID de miembro requerido',
    });
  }

  // ========================================
  // GET: Obtener miembro por ID
  // ========================================
  if (req.method === 'GET') {
    try {
      const miembro = await obtenerMiembro(id);
      return res.status(200).json({
        success: true,
        data: miembro,
      });
    } catch (error) {
      console.error(`❌ Error GET /api/equipo-marketing/members/${id}:`, error);
      return res.status(404).json({
        success: false,
        error: 'Miembro no encontrado',
        message: error.message,
      });
    }
  }

  // ========================================
  // PUT: Actualizar miembro (solo admin)
  // ========================================
  if (req.method === 'PUT') {
    try {
      const { userId } = getAuth(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: 'No autenticado',
          message: 'Debes iniciar sesión',
        });
      }

      // TODO: Validar que el usuario sea admin
      // Por ahora permitir para testing

      const { nombre, rol, funcion, foto_url, activo, posicion_orden } = req.body;

      const miembroActualizado = await actualizarMiembroEquipo(id, {
        nombre,
        rol,
        funcion,
        foto_url,
        activo,
        posicion_orden,
      });

      return res.status(200).json({
        success: true,
        data: miembroActualizado,
        message: 'Miembro actualizado exitosamente',
      });
    } catch (error) {
      console.error(`❌ Error PUT /api/equipo-marketing/members/${id}:`, error);
      return res.status(400).json({
        success: false,
        error: 'Error al actualizar miembro',
        message: error.message,
      });
    }
  }

  // ========================================
  // DELETE: Eliminar miembro (solo admin)
  // ========================================
  if (req.method === 'DELETE') {
    try {
      const { userId } = getAuth(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: 'No autenticado',
          message: 'Debes iniciar sesión',
        });
      }

      // TODO: Validar que el usuario sea admin
      // Por ahora permitir para testing

      await eliminarMiembroEquipo(id);

      return res.status(200).json({
        success: true,
        message: 'Miembro eliminado exitosamente',
      });
    } catch (error) {
      console.error(`❌ Error DELETE /api/equipo-marketing/members/${id}:`, error);
      return res.status(400).json({
        success: false,
        error: 'Error al eliminar miembro',
        message: error.message,
      });
    }
  }

  // ========================================
  // Método no permitido
  // ========================================
  return res.status(405).json({
    success: false,
    error: 'Método no permitido',
    allowed: ['GET', 'PUT', 'DELETE'],
  });
}
