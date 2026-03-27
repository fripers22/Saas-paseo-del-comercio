/**
 * =========================================
 * API ROUTE: IMAGE CACHE STATS
 * =========================================
 * 
 * Endpoint para monitoreo del cache de imágenes.
 * Retorna estadísticas: hit rate, tamaño total, etc.
 * 
 * @route GET /api/images/stats
 * @author Comercio en Santander
 * @created 2026-03-26
 */

import { getVariantImageCache } from '../../../backend/cache/variantImageCache.js';

export default async function handler(req, res) {
  // Solo GET y opcional: restricción a admin
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const variantCache = getVariantImageCache();
    const stats = await variantCache.getStats();

    // Headers
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Access-Control-Allow-Origin', '*');

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      cache: {
        name: stats.name,
        hitRate: stats.hitRate,
        totalHits: stats.hits,
        totalMisses: stats.misses,
        cachedItems: stats.keys,
        totalSizeKB: (stats.totalSize / 1024).toFixed(2),
        totalSizeMB: stats.sizeInMB,
        internalStats: {
          nodeHits: stats.internalHits,
          nodeMisses: stats.internalMisses,
          evictions: stats.kicker,
        }
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        imageProxyTimeoutMs: process.env.IMAGE_PROXY_TIMEOUT_MS,
        imageProxyDownloadSlaMs: process.env.IMAGE_PROXY_DOWNLOAD_SLA_MS,
      }
    });

  } catch (error) {
    console.error('[IMAGE_STATS] Error:', error);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
}
