/**
 * =========================================
 * API ROUTE: DELETE RED SOCIAL
 * =========================================
 * 
 * Endpoint para eliminar una red social.
 * 
 * @route DELETE /api/redes-sociales/delete/[id]
 * @returns {Object} Confirmación de eliminación
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import redesSocialesService from '../../../../backend/supabase/services/redes-sociales.service.js';
import ImageStorageService from '../../../../lib/storage/ImageStorageService.js';
import { invalidateImage } from '../../../../backend/cache/imageStorageCache.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método DELETE
  if (req.method !== 'DELETE') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido',
      message: 'Solo se permite DELETE'
    });
  }

  try {
    const { id } = req.query;
    const redSocialId = parseInt(id);

    // Validar ID
    if (!id || isNaN(redSocialId)) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido',
        message: 'Debe proporcionar un ID válido'
      });
    }

    // Obtener red social para recuperar URL del icono antes de eliminar en BD
    const redSocial = await redesSocialesService.getRedSocialById(redSocialId);

    // Eliminar imagen original del storage (redes no manejan variantes)
    if (redSocial?.urlIcono) {
      await ImageStorageService.deleteImageByUrl(redSocial.urlIcono);
      invalidateImage(redSocial.urlIcono);
    }

    // Eliminar red social
    await redesSocialesService.deleteRedSocial(redSocialId);

    // Respuesta exitosa
    // 🔄 Notificar al cliente que debe invalidar caché (opcional)
    res.setHeader('X-Invalidate-Cache', 'redes');
    
    return res.status(200).json({
      success: true,
      message: 'Red social eliminada exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/redes-sociales/delete:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al eliminar red social',
      message: 'No fue posible eliminar la red social de la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
