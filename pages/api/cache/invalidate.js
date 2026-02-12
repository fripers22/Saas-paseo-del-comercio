/**
 * =========================================
 * API ROUTE: INVALIDATE CACHE
 * =========================================
 * 
 * Endpoint para invalidar manualmente el cache de datos.
 * Útil para debugging y control manual del cache.
 * 
 * @route POST /api/cache/invalidate
 * @body {string} tipo - 'plazoletas', 'organizaciones', 'tiendas', 'productos', o 'all'
 * @body {number} id - ID de tienda/producto (opcional, requerido para invalidar uno específico)
 * @returns {Object} Resultado de la invalidación
 * @author Comercio en Santander
 * @created 2026-02-06
 */

import { 
  invalidatePlazoletasCache, 
  invalidateOrganizacionesCache,
  invalidateStoreCache,
  invalidateStoreProductsCache,
  invalidateAllProductsCache,
  invalidateAllDataCache,
  getDataCacheStats 
} from '../../../backend/node-cache/dataCache.js';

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
    const { tipo, id } = req.body;

    // Validar parámetro
    const tiposValidos = ['plazoletas', 'organizaciones', 'tiendas', 'productos', 'all'];
    if (!tipo || !tiposValidos.includes(tipo)) {
      return res.status(400).json({
        success: false,
        error: 'Parámetro inválido',
        message: `El parámetro 'tipo' debe ser uno de: ${tiposValidos.join(', ')}`
      });
    }

    let resultado = {};

    // Invalidar según tipo
    switch (tipo) {
      case 'plazoletas':
        const plazoletasInvalidated = invalidatePlazoletasCache();
        resultado = {
          invalidated: 'plazoletas',
          success: plazoletasInvalidated,
          message: plazoletasInvalidated 
            ? 'Cache de plazoletas invalidado correctamente' 
            : 'No había cache de plazoletas para invalidar'
        };
        break;

      case 'organizaciones':
        const organizacionesInvalidated = invalidateOrganizacionesCache();
        resultado = {
          invalidated: 'organizaciones',
          success: organizacionesInvalidated,
          message: organizacionesInvalidated 
            ? 'Cache de organizaciones invalidado correctamente' 
            : 'No había cache de organizaciones para invalidar'
        };
        break;

      case 'tiendas':
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'ID requerido',
            message: 'Se requiere el parámetro "id" para invalidar una tienda específica'
          });
        }
        const storeInvalidated = invalidateStoreCache(parseInt(id));
        resultado = {
          invalidated: `tienda_${id}`,
          success: storeInvalidated,
          message: storeInvalidated 
            ? `Cache de tienda #${id} invalidado correctamente` 
            : `No había cache para la tienda #${id}`
        };
        break;

      case 'productos':
        if (id) {
          // Invalidar productos de una tienda específica
          const productsInvalidated = invalidateStoreProductsCache(parseInt(id));
          resultado = {
            invalidated: `productos_tienda_${id}`,
            success: productsInvalidated > 0,
            message: `${productsInvalidated} entradas de cache de productos de tienda #${id} invalidadas`
          };
        } else {
          // Invalidar todos los productos
          const allProductsInvalidated = invalidateAllProductsCache();
          resultado = {
            invalidated: 'productos_all',
            success: allProductsInvalidated > 0,
            message: `${allProductsInvalidated} entradas de cache de productos invalidadas`
          };
        }
        break;

      case 'all':
        invalidateAllDataCache();
        resultado = {
          invalidated: 'all',
          success: true,
          message: 'Todo el cache de datos invalidado correctamente'
        };
        break;
    }

    // Obtener estadísticas actuales del cache
    const stats = getDataCacheStats();

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      ...resultado,
      stats: {
        keys: stats.keys,
        hits: stats.hits,
        misses: stats.misses,
        hitRate: stats.hits > 0 ? ((stats.hits / (stats.hits + stats.misses)) * 100).toFixed(2) + '%' : '0%'
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error en /api/cache/invalidate:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al invalidar cache',
      message: 'No fue posible invalidar el cache',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
