/**
 * =========================================
 * API ROUTE: GET PLAZOLETAS
 * =========================================
 * 
 * Endpoint para obtener todas las plazoletas con sus imágenes
 * desde la base de datos de Supabase.
 * 
 * @route GET /api/plazoletas/get-all
 * @returns {Object} Lista de plazoletas con imágenes
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import plazoletasService from '../../../backend/supabase/services/plazoletas.service.js';
import { getCachedPlazoletas } from '../../../backend/node-cache/dataCache.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método GET
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido',
      message: 'Solo se permite GET'
    });
  }

  try {
    // Extraer query params (opcional)
    const { 
      tipo_ubicacion,
      include_images = 'true',
      only_active = 'true',
      summary = 'false'
    } = req.query;

    // Si se solicita solo resumen
    if (summary === 'true') {
      const plazoletas = await plazoletasService.getPlazoletasSummary();
      
      return res.status(200).json({
        success: true,
        count: plazoletas.length,
        data: plazoletas,
        message: 'Resumen de plazoletas obtenido exitosamente'
      });
    }

    // Obtener plazoletas completas con imágenes
    const options = {
      includeImages: include_images === 'true',
      onlyActive: only_active === 'true',
      tipoUbicacion: tipo_ubicacion || null,
    };
    
    // Usar cache de Node
    const { data: plazoletas, cacheStatus } = await getCachedPlazoletas(
      () => plazoletasService.getPlazoletasWithImages(options)
    );

    // ✅ LOG RESUMEN
    console.log(`📄 [API/PLAZOLETAS] ${plazoletas.length} plazas devueltas | Cache: ${cacheStatus}`);

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      count: plazoletas.length,
      data: plazoletas,
      message: 'Plazoletas obtenidas exitosamente',
      metadata: {
        includeImages: options.includeImages,
        onlyActive: options.onlyActive,
        filteredByTipo: !!tipo_ubicacion,
        cache: cacheStatus,
      }
    });

  } catch (error) {
    console.error('❌ Error en /api/plazoletas/get-all:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener plazoletas',
      message: 'No fue posible consultar las plazoletas desde la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

