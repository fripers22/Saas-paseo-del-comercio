import { getCachedImageWithStatus } from '../../lib/node-cache/imageCache.js';
import path from 'path';
import fs from 'fs';

/**
 * API endpoint para servir imágenes de introducción con cache
 * 
 * GET /api/intro-images?path=assets/ImagesBackgroundHome/intro/mobile/dron.jpg
 * 
 * Características:
 * - Sirve imágenes desde cache RAM (Node-cache)
 * - Establece headers HTTP para cache del navegador agresivo
 * - Valida rutas para prevenir directory traversal
 * - Retorna imágenes JPG con Content-Type correcto
 */
export default async function handler(req, res) {
  // Solo permitir GET
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      error: 'Método no permitido',
      allowed: ['GET'] 
    });
  }

  try {
    // Obtener path desde query params
    const { path: imagePath } = req.query;

    // Validar que se proporcionó un path
    if (!imagePath) {
      return res.status(400).json({ 
        error: 'Parámetro "path" requerido' 
      });
    }

    // Si es un array, tomar el primer elemento
    const pathToProcess = Array.isArray(imagePath) ? imagePath[0] : imagePath;

    // Validar que el path es una string
    if (!pathToProcess || typeof pathToProcess !== 'string') {
      return res.status(400).json({ 
        error: 'Path debe ser una cadena de texto' 
      });
    }

    // Validación de seguridad: prevenir directory traversal
    // Usar path.posix.normalize() para mantener "/" consistentemente
    // (en Windows, path.normalize() convierte "/" a "\", causando fallos en startsWith)
    const normalizedPath = path.posix.normalize(pathToProcess);
    if (normalizedPath.includes('..') || normalizedPath.startsWith('/')) {
      return res.status(403).json({ 
        error: 'Path no permitido' 
      });
    }

    // Validar que el path comienza con el prefijo permitido
    const allowedPrefix = 'assets/ImagesBackgroundHome/intro/';
    if (!normalizedPath.startsWith(allowedPrefix)) {
      return res.status(403).json({ 
        error: 'Solo se permiten imágenes de introducción' 
      });
    }

    // Validar extensión de archivo (solo JPG/JPEG)
    const ext = path.extname(normalizedPath).toLowerCase();
    if (ext !== '.jpg' && ext !== '.jpeg') {
      return res.status(400).json({ 
        error: 'Solo se permiten imágenes JPG/JPEG' 
      });
    }

    // Construir path completo con "public/" para filesystem
    // (Next.js sirve public/ desde raíz, pero en filesystem está en public/)
    const fullPath = `public/${normalizedPath}`;

    // Obtener imagen desde cache (o filesystem si no está cacheada)
    const { buffer: imageBuffer, cacheStatus } = await getCachedImageWithStatus(fullPath);

    // Verificar que la imagen existe
    if (!imageBuffer) {
      return res.status(404).json({ 
        error: 'Imagen no encontrada',
        path: normalizedPath 
      });
    }

    // Establecer headers de cache agresivos
    // Cache en navegador: 7 días
    // max-age: 604800 segundos = 7 días
    // public: permite cache en CDN/proxies
    // immutable: indica que el recurso no cambiará
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.setHeader('ETag', `"${normalizedPath}-${imageBuffer.length}"`);
    res.setHeader('X-Cache', cacheStatus);
    
    // Headers adicionales para optimización
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    const isCacheHit = cacheStatus === 'HIT';
    const logMessage = isCacheHit
      ? `[INTRO_CACHE_TEST] segunda carga todo cargado desde la cache path=${normalizedPath}`
      : `[INTRO_CACHE_TEST] primera carga path=${normalizedPath}`;
    const logColor = isCacheHit ? '\x1b[32m' : '\x1b[31m';
    console.log(`${logColor}${logMessage}\x1b[0m`);

    // Enviar imagen
    return res.status(200).send(imageBuffer);

  } catch (error) {
    console.error('[intro-images API] Error al servir imagen:', error);
    
    // Distinguir entre error de archivo no encontrado y otros errores
    if (error.code === 'ENOENT') {
      return res.status(404).json({ 
        error: 'Imagen no encontrada',
        message: error.message 
      });
    }
    
    // Error genérico del servidor
    return res.status(500).json({ 
      error: 'Error al procesar la imagen',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

/**
 * Configuración de Next.js para manejar respuestas grandes
 * Permite enviar buffers de imágenes sin límite de tamaño
 */
export const config = {
  api: {
    responseLimit: false,
  },
};
