/**
 * =========================================
 * API: EQUIPO MARKETING - MIEMBROS
 * =========================================
 * 
 * Endpoints para obtener y crear miembros del equipo
 * 
 * @route GET /api/equipo-marketing/members - Obtener todos
 * @route POST /api/equipo-marketing/members - Crear nuevo
 */

import { getAuth } from '@clerk/nextjs/server';
import { obtenerMiembrosEquipo, crearMiemberoEquipo } from '@/backend/supabase/services/equipo_marketing/equipoMarketing.service';

export default async function handler(req, res) {
  // ========================================
  // GET: Obtener todos los miembros
  // ========================================
  if (req.method === 'GET') {
    try {
      const miembros = await obtenerMiembrosEquipo();
      return res.status(200).json({
        success: true,
        data: miembros,
        count: miembros.length,
      });
    } catch (error) {
      console.error('❌ Error GET /api/equipo-marketing/members:', error);
      return res.status(500).json({
        success: false,
        error: 'Error al obtener miembros del equipo',
        message: error.message,
      });
    }
  }

  // ========================================
  // POST: Crear nuevo miembro (solo admin)
  // ========================================
  if (req.method === 'POST') {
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

      // Validación básica
      if (!nombre || !rol || !funcion || !foto_url) {
        return res.status(400).json({
          success: false,
          error: 'Campos requeridos faltantes',
          message: 'Se requieren: nombre, rol, funcion, foto_url',
        });
      }

      const nuevoMiembro = await crearMiemberoEquipo({
        nombre,
        rol,
        funcion,
        foto_url,
        activo,
        posicion_orden,
      });

      return res.status(201).json({
        success: true,
        data: nuevoMiembro,
        message: 'Miembro creado exitosamente',
      });
    } catch (error) {
      console.error('❌ Error POST /api/equipo-marketing/members:', error);
      return res.status(400).json({
        success: false,
        error: 'Error al crear miembro',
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
    allowed: ['GET', 'POST'],
  });
}
