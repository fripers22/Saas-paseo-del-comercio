/**
 * =========================================
 * API ENDPOINT: GENERAR SIGNED URLS
 * =========================================
 * 
 * Genera URLs firmadas temporales para imágenes
 * (Compatible con storage activo y URLs legacy)
 * 
 * @endpoint GET /api/images/signed?url=<image-url>&expires=<seconds>
 * @returns {Object} URL firmada temporal
 * @updated 2026-02-22 (migración a ImageStorageService)
 */

import ImageStorageService from '../../../lib/storage/ImageStorageService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido' 
    });
  }

  try {
    const { url, key, expires = '3600' } = req.query;

    // Validar que se proporcionó url o key
    if (!url && !key) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere "url" o "key" como parámetro'
      });
    }

    const expiresIn = parseInt(expires, 10);

    // Validar tiempo de expiración
    if (isNaN(expiresIn) || expiresIn < 60 || expiresIn > 604800) {
      return res.status(400).json({
        success: false,
        error: 'El tiempo de expiración debe estar entre 60 y 604800 segundos (1 min - 7 días)'
      });
    }

    let result;
    try {
      // Generar signed URL desde key o url
      // ImageStorageService.getSignedUrl() acepta ambos formatos
      const urlOrKey = key || url;
      const signedUrl = await ImageStorageService.getSignedUrl(urlOrKey, expiresIn);

      result = {
        success: true,
        signedUrl: signedUrl,
        expiresIn: expiresIn,
        expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString()
      };
    } catch (error) {
      throw new Error(`Error generando signed URL: ${error.message}`);
    }

    // Cache la respuesta por 50 minutos (10 min antes de expirar)
    const cacheTime = Math.max(60, expiresIn - 600);
    res.setHeader('Cache-Control', `public, max-age=${cacheTime}`);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Error al generar signed URL:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Error interno del servidor'
    });
  }
}
