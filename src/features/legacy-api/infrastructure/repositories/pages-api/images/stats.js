/**
 * =========================================
 * API ROUTE: IMAGE CACHE STATS (DEPRECATED)
 * =========================================
 * 
 * Este endpoint retornaba estadísticas del cache de imágenes de servidor.
 * Deprecado en Sprint 9 tras eliminar caches de servidor.
 * 
 * @route GET /api/images/stats
 * @deprecated Sprint 9 - Cache de servidor eliminado
 */

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return res.status(200).json({
    success: true,
    message: 'Image cache stats endpoint deprecated. Server-side image cache removed in Sprint 9.',
    timestamp: new Date().toISOString()
  });
}
