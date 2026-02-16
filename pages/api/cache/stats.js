/**
 * API Route: /api/cache/stats
 * 
 * Retorna estadísticas del cache de imágenes del servidor
 * Útil para verificar que el cache esté funcionando correctamente
 * 
 * @route GET /api/cache/stats
 * @returns {Object} Estadísticas del cache
 */

import ImageStorageService from '../../../lib/storage/ImageStorageService.js';
import imageCache from '../../../backend/node-cache/imageCache.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Estadísticas del cache de imágenes remotas (Contabo)
    const remoteStats = ImageStorageService.getCacheStats();
    const remoteInfo = ImageStorageService.getInfo();

    // Estadísticas del cache de imágenes locales
    const localStats = imageCache.getStats();
    const localKeys = imageCache.keys();

    // Calcular totales
    const totalImages = remoteStats.keys + localKeys.length;
    const totalHits = remoteStats.hits + localStats.hits;
    const totalMisses = remoteStats.misses + localStats.misses;
    const totalHitRate = totalHits / (totalHits + totalMisses) || 0;

    // Estimación de memoria (50KB promedio por imagen)
    const avgImageSize = 50;
    const estimatedMemoryMB = (totalImages * avgImageSize / 1024).toFixed(2);

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      cache: {
        remote: {
          provider: remoteInfo.provider,
          imagesInCache: remoteStats.keys,
          hits: remoteStats.hits,
          misses: remoteStats.misses,
          hitRate: `${(remoteStats.hitRate * 100).toFixed(2)}%`,
          config: {
            ttl: '3600s (1 hora)',
            maxItems: 1000
          }
        },
        local: {
          imagesInCache: localKeys.length,
          hits: localStats.hits,
          misses: localStats.misses,
          hitRate: localStats.hits / (localStats.hits + localStats.misses) 
            ? `${((localStats.hits / (localStats.hits + localStats.misses)) * 100).toFixed(2)}%`
            : '0.00%',
          config: {
            ttl: '3600s (1 hora)',
            maxItems: 1500
          },
          examples: localKeys.slice(0, 5)
        },
        total: {
          imagesInCache: totalImages,
          hits: totalHits,
          misses: totalMisses,
          hitRate: `${(totalHitRate * 100).toFixed(2)}%`,
          estimatedMemoryMB: parseFloat(estimatedMemoryMB)
        }
      },
      browserCache: {
        remote: 'max-age=86400s (24 horas)',
        local: 'max-age=604800s (7 días)',
        features: ['stale-while-revalidate', 'immutable']
      },
      recommendations: getRecommendations(totalHitRate, totalImages, totalHits, totalMisses)
    });

  } catch (error) {
    console.error('[CACHE STATS] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error obteniendo estadísticas del cache',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

function getRecommendations(hitRate, totalImages, hits, misses) {
  const recommendations = [];
  const totalRequests = hits + misses;

  // Hit rate recommendations
  if (hitRate < 0.5 && totalRequests > 100) {
    recommendations.push({
      severity: 'warning',
      message: 'Hit rate bajo (<50%). Considera aumentar el TTL del cache.',
      action: 'Aumentar cacheTTL en lib/storage/config.js'
    });
  } else if (hitRate > 0.8 && totalRequests > 50) {
    recommendations.push({
      severity: 'success',
      message: 'Hit rate excelente (>80%). El cache está funcionando correctamente.',
      action: null
    });
  }

  // Memory recommendations
  if (totalImages > 800) {
    recommendations.push({
      severity: 'warning',
      message: 'Muchas imágenes en cache (>800). Considera limpiar el cache periódicamente.',
      action: 'Llamar a /api/cache/clear o reiniciar el servidor'
    });
  } else if (totalImages > 0) {
    recommendations.push({
      severity: 'info',
      message: 'Uso de memoria del cache dentro de límites normales.',
      action: null
    });
  }

  // Warmup recommendation
  if (totalImages === 0 && totalRequests === 0) {
    recommendations.push({
      severity: 'info',
      message: 'Cache vacío. Esto es normal después de reiniciar el servidor.',
      action: 'Las imágenes se cachearán automáticamente al ser solicitadas'
    });
  }

  return recommendations;
}
