/**
 * =========================================
 * API ROUTE: CREATE RED SOCIAL
 * =========================================
 * 
 * Endpoint para crear una nueva red social
 * en la base de datos de Supabase.
 * 
 * @route POST /api/redes-sociales/create
 * @body {nombre, linkRed, urlIcono}
 * @returns {Object} Red social creada
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import redesSocialesService from '../../../backend/supabase/services/redes-sociales.service.js';
import { invalidateImages } from '../../../backend/cache/imageStorageCache.js';

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido',
      message: 'Solo se permite POST'
    });
  }

  try {
    const { nombre, linkRed, urlIcono } = req.body;

    // Validaciones básicas
    if (!nombre || !linkRed) {
      return res.status(400).json({
        success: false,
        error: 'Datos incompletos',
        message: 'Los campos nombre y linkRed son obligatorios'
      });
    }

    // Crear red social
    const nuevaRedSocial = await redesSocialesService.createRedSocial({
      nombre,
      linkRed,
      urlIcono: urlIcono || ''
    });

    if (isHttpUrl(urlIcono)) {
      try {
        invalidateImages([urlIcono]);
      } catch (cacheError) {
        console.warn('[REDES CREATE] Advertencia invalidando cache de imagen:', cacheError.message);
      }
    }

    // Respuesta exitosa
    // 🔄 Notificar al cliente que debe invalidar caché (opcional)
    res.setHeader('X-Invalidate-Cache', 'redes');
    
    return res.status(201).json({
      success: true,
      data: nuevaRedSocial,
      message: 'Red social creada exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/redes-sociales/create:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al crear red social',
      message: 'No fue posible crear la red social en la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
