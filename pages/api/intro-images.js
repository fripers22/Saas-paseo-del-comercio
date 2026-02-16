/**
 * API DEPRECADO: Las imágenes de introducción ahora se sirven a través
 * del proxy unificado en /api/images/proxy?path=<path>
 * 
 * Este endpoint delega directamente al proxy para mantener
 * compatibilidad hacia atrás. Se puede eliminar en futuras versiones.
 * 
 * MIGRACIÓN:
 * ❌ GET /api/intro-images?path=assets/ImagesBackgroundHome/intro/mobile/dron.jpg
 * ✅ GET /api/images/proxy?path=assets/ImagesBackgroundHome/intro/mobile/dron.jpg
 */

import proxyHandler from './images/proxy.js';

export default async function handler(req, res) {
  // Solo permitir GET
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      error: 'Método no permitido',
      allowed: ['GET'] 
    });
  }

  try {
    // Validar que se proporcionó un path
    const { path: imagePath } = req.query;
    if (!imagePath) {
      return res.status(400).json({ 
        error: 'Parámetro "path" requerido',
        note: 'Use /api/images/proxy?path=...' 
      });
    }

    // Agregar header para indicar que fue redirigido
    res.setHeader('X-Forwarded-From', '/api/intro-images');
    
    // Delegar al proxy unificado
    return proxyHandler(req, res);

  } catch (error) {
    console.error('[intro-images API] Error al delegar al proxy:', error);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ 
      error: 'Error al procesar la imagen',
      note: 'El endpoint intro-images ahora delega a /api/images/proxy'
    });
  }
}

/**
 * Configuración de Next.js para manejar respuestas grandes
 */
export const config = {
  api: {
    responseLimit: false,
  },
};
