/**
 * API Route: /api/cardsproductos
 * 
 * Endpoint OPTIMIZADO para obtener productos para cards de plazoleta.
 * Solo retorna los campos MÍNIMOS necesarios para renderizar las cards.
 * Usa Node-Cache para optimizar las consultas (TTL: 1 hora)
 * 
 * Usado en: Vista plazoleta, home, grids de productos
 */

import { getCachedProducts, invalidateAllProductsCache, invalidateStoreProductsCache } from '@/backend/node-cache/dataCache.js';
import logger from '@/lib/logger';
import { getCardsProductsUseCase } from '@/features/legacy-api/application/use-cases/get-cards-products.use-case.js';

const log = logger.child('api:cardsproductos');

export default async function handler(req, res) {
  // Manejar invalidación de cache (POST con ?invalidate=true o ?invalidateStore=true)
  if (req.method === 'POST' && req.query.invalidate === 'true') {
    invalidateAllProductsCache();
    return res.status(200).json({ success: true, message: 'Cache de todos los productos invalidado' });
  }

  if (req.method === 'POST' && req.query.invalidateStore) {
    const storeId = parseInt(req.query.invalidateStore);
    const deleted = invalidateStoreProductsCache(storeId);
    return res.status(200).json({ success: true, message: `${deleted} entradas de cache invalidadas` });
  }

  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const filters = {
      category: req.body.category || null,
      storeId: req.body.storeId || null,
      status: req.body.status !== undefined ? req.body.status : 'publicado',
      limit: req.body.limit || 500,
      offset: req.body.offset || 0,
    };

    // Usar Node-Cache para obtener datos
    const { data: products, cacheStatus } = await getCachedProducts(
      filters,
      () => getCardsProductsUseCase(filters)
    );

    // ✅ LOG RESUMEN
    log.info('Productos devueltos', { total: products.length, cacheStatus });
    
    // 🔍 DEBUG: Mostrar si hay productos sin imágenes
    const productsWithoutImages = products.filter(p => !p.image);
    if (productsWithoutImages.length > 0) {
      log.warn('Productos sin imagenes', {
        total: productsWithoutImages.length,
        productos: productsWithoutImages.map((p) => ({ id: p.id, name: p.name, storeId: p.storeId }))
      });
    }

    // Agregar headers para prevenir cache del navegador
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    return res.status(200).json({ 
      success: true,
      products,
      total: products.length,
      _cacheStatus: cacheStatus  // Para debugging (quitar en producción si quieres)
    });

  } catch (error) {
    log.error('Error en /api/cardsproductos', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
