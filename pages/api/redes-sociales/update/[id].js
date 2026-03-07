/**
 * =========================================
 * API ROUTE: UPDATE RED SOCIAL
 * =========================================
 * 
 * Endpoint para actualizar una red social existente.
 * 
 * @route PUT /api/redes-sociales/update/[id]
 * @body {nombre, linkRed, urlIcono}
 * @returns {Object} Red social actualizada
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import redesSocialesService from '../../../../backend/supabase/services/redes-sociales.service.js';
import { invalidateImages } from '../../../../backend/cache/imageStorageCache.js';

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método PUT
  if (req.method !== 'PUT') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido',
      message: 'Solo se permite PUT'
    });
  }

  try {
    const { id } = req.query;
    const { nombre, linkRed, urlIcono } = req.body;

    // Validar ID
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido',
        message: 'Debe proporcionar un ID válido'
      });
    }

    // Preparar datos a actualizar
    const updates = {};
    if (nombre !== undefined) updates.nombre = nombre;
    if (linkRed !== undefined) updates.linkRed = linkRed;
    if (urlIcono !== undefined) updates.urlIcono = urlIcono;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Sin datos para actualizar',
        message: 'Debe proporcionar al menos un campo para actualizar'
      });
    }

    let urlIconoAnterior = null;
    if (urlIcono !== undefined) {
      const redSocialActual = await redesSocialesService.getRedSocialById(parseInt(id));
      urlIconoAnterior = redSocialActual?.urlIcono || null;
    }

    // Actualizar red social
    const redSocialActualizada = await redesSocialesService.updateRedSocial(
      parseInt(id),
      updates
    );

    if (urlIcono !== undefined) {
      const urlsToInvalidate = [];
      if (isHttpUrl(urlIcono) && urlIcono !== urlIconoAnterior) {
        urlsToInvalidate.push(urlIcono);
      }
      if (isHttpUrl(urlIconoAnterior) && urlIconoAnterior !== urlIcono) {
        urlsToInvalidate.push(urlIconoAnterior);
      }

      if (urlsToInvalidate.length > 0) {
        try {
          invalidateImages(urlsToInvalidate);
        } catch (cacheError) {
          console.warn('[REDES UPDATE] Advertencia invalidando cache de imagen:', cacheError.message);
        }
      }
    }

    // Respuesta exitosa
    // 🔄 Notificar al cliente que debe invalidar caché (opcional)
    res.setHeader('X-Invalidate-Cache', 'redes');
    
    return res.status(200).json({
      success: true,
      data: redSocialActualizada,
      message: 'Red social actualizada exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/redes-sociales/update:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al actualizar red social',
      message: 'No fue posible actualizar la red social en la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
