/**
 * =========================================
 * API: EQUIPO MARKETING - CONFIGURACIÓN
 * =========================================
 * 
 * Endpoints para obtener y actualizar configuración global
 * (WhatsApp, título, descripción)
 * 
 * @route GET /api/equipo-marketing/config - Obtener configuración
 * @route PUT /api/equipo-marketing/config - Actualizar (admin)
 */

import { getAuth } from '@clerk/nextjs/server';
import {
  obtenerConfiguracionEquipo,
  actualizarConfiguracionEquipo,
} from '@/backend/supabase/services/equipo_marketing/equipoMarketing.service';

export default async function handler(req, res) {
  // ========================================
  // GET: Obtener configuración
  // ========================================
  if (req.method === 'GET') {
    try {
      const config = await obtenerConfiguracionEquipo();
      return res.status(200).json({
        success: true,
        data: config,
      });
    } catch (error) {
      console.error('❌ Error GET /api/equipo-marketing/config:', error);
      return res.status(500).json({
        success: false,
        error: 'Error al obtener configuración',
        message: error.message,
      });
    }
  }

  // ========================================
  // PUT: Actualizar configuración (solo admin)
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

      const { configId, numero_whatsapp, Correo, titulo_seccion, descripcion_general, logo } = req.body;

      if (!configId) {
        return res.status(400).json({
          success: false,
          error: 'configId es requerido',
        });
      }

      const configActualizada = await actualizarConfiguracionEquipo(configId, {
        numero_whatsapp,
        Correo,
        titulo_seccion,
        descripcion_general,
        logo,
      });

      return res.status(200).json({
        success: true,
        data: configActualizada,
        message: 'Configuración actualizada exitosamente',
      });
    } catch (error) {
      console.error('❌ Error PUT /api/equipo-marketing/config:', error);
      return res.status(400).json({
        success: false,
        error: 'Error al actualizar configuración',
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
    allowed: ['GET', 'PUT'],
  });
}
