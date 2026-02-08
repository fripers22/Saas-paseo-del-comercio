/**
 * =========================================
 * API ROUTE: UNIFIED IMAGE PROXY
 * =========================================
 *
 * Proxy unificado para servir tanto imágenes locales (intro) 
 * como remotas (Contabo S3) con:
 * - Cache unificado Node-Cache (1 hora TTL, 500 imágenes máximo)
 * - Limpieza automática cada 10 minutos
 * - CORS habilitado
 * - Reintentos automáticos para Contabo (3 intentos, backoff exponencial)
 * - Fallbacks seguros
 * - Validación de URLs
 * - Soporte para imágenes locales y remotas
 *
 * @route GET /api/images/proxy?url=<encoded_url> (Contabo S3)
 * @route GET /api/images/proxy?path=<encoded_path> (imágenes locales/intro)
 * @returns {Buffer} Imagen con headers optimizados
 * @author Comercio en Santander
 * @created 2026-02-07
 * @updated 2026-02-08 (consolidación a Node-Cache unificado)
 */

import https from 'https';
import { URL } from 'url';
import { getCachedImageWithStatus, getCache } from '../../../backend/node-cache/imageCache.js';
import path from 'path';
import fs from 'fs';

// =========================================
// CONFIGURACIÓN
// =========================================

const CONTABO_DOMAIN = 'usc1.contabostorage.com';
const MAX_RETRIES = 3;
const TIMEOUT_MS = 8000; // 8 segundos timeout
const CACHE_TTL = 3600; // 1 hora (manejado automáticamente por Node-Cache stdTTL)

const LOG_COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  orange: '\x1b[33m'
};

// Obtener instancia única de Node-Cache (compartida con imágenes locales)
const imageCache = getCache();

// =========================================
// UTILIDADES
// =========================================

/**
 * Valida que la URL sea de Contabo
 */
function isValidContaboUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname === CONTABO_DOMAIN && parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Obtiene extension del archivo
 */
function getFileExtension(url) {
  try {
    const pathname = new URL(url).pathname;
    const match = pathname.match(/\.([a-z0-9]+)$/i);
    return match ? match[1].toLowerCase() : 'jpg';
  } catch {
    return 'jpg';
  }
}

/**
 * Obtiene MIME type
 */
function getMimeType(ext) {
  const types = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    avif: 'image/avif',
    gif: 'image/gif',
    svg: 'image/svg+xml'
  };
  return types[ext] || 'image/jpeg';
}

/**
 * Descarga imagen desde Contabo con reintentos y cache
 * Usa Node-Cache para almacenamiento unificado
 */
async function fetchImageFromContabo(url, retryCount = 0) {
  // Verificar cache primero
  const cachedData = imageCache.get(url);
  if (cachedData) {
    console.log(LOG_COLORS.orange + `[IMAGE_PROXY] HIT EN CACHE (Contabo): ${url}` + LOG_COLORS.reset);
    return cachedData;
  }

  console.log(LOG_COLORS.red + `[IMAGE_PROXY] PRIMERA CARGA (Contabo): ${url}` + LOG_COLORS.reset);

  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    https.get(url, { timeout: TIMEOUT_MS }, (res) => {
      clearTimeout(timeoutId);

      // Si es redirect, seguirlo
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        if (retryCount < MAX_RETRIES) {
          return fetchImageFromContabo(res.headers.location, retryCount + 1)
            .then(resolve)
            .catch(reject);
        }
      }

      // Si no es 200, rechazar
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode}`));
      }

      const chunks = [];
      let size = 0;

      res.on('data', (chunk) => {
        size += chunk.length;
        // Limitar a 10MB
        if (size > 10 * 1024 * 1024) {
          res.destroy();
          reject(new Error('Imagen demasiado grande'));
        } else {
          chunks.push(chunk);
        }
      });

      res.on('end', () => {
        clearTimeout(timeoutId);
        const buffer = Buffer.concat(chunks);
        
        // Guardar en Node-Cache (con TTL automático)
        imageCache.set(url, buffer);

        console.log(LOG_COLORS.green + `[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): ${url} - Size: ${buffer.length}B` + LOG_COLORS.reset);
        resolve(buffer);
      });

      res.on('error', (err) => {
        clearTimeout(timeoutId);
        reject(err);
      });
    }).on('error', (err) => {
      clearTimeout(timeoutId);
      if (retryCount < MAX_RETRIES) {
        // Reintentar con espera exponencial
        const delay = Math.pow(2, retryCount) * 1000;
        console.log(`[IMAGE_PROXY] Reintento ${retryCount + 1}/${MAX_RETRIES} en ${delay}ms: ${url}`);
        setTimeout(() => {
          fetchImageFromContabo(url, retryCount + 1)
            .then(resolve)
            .catch(reject);
        }, delay);
      } else {
        reject(err);
      }
    });
  });
}

/**
 * Crea placeholder PNG 1x1 transparente
 */
function createPlaceholder() {
  // PNG 1x1 pixel transparente (95 bytes)
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
}

// =========================================
// HANDLER PRINCIPAL
// =========================================

export default async function handler(req, res) {
  // Solo GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { url, path: imagePath } = req.query;

    // ===== CASO 1: IMÁGENES LOCALES (intro) =====
    if (imagePath) {
      return handleLocalImage(imagePath, res);
    }

    // ===== CASO 2: IMÁGENES CONTABO =====
    if (url) {
      return handleContaboImage(url, res);
    }

    return res.status(400).json({ error: 'URL o path requerido' });

  } catch (error) {
    console.error('[IMAGE_PROXY] Error general:', error);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

/**
 * Maneja imágenes locales desde filesystem (intro)
 */
async function handleLocalImage(imagePath, res) {
  try {
    // Si es array, tomar primer elemento
    const pathToProcess = Array.isArray(imagePath) ? imagePath[0] : imagePath;

    if (!pathToProcess || typeof pathToProcess !== 'string') {
      return res.status(400).json({ error: 'Path debe ser una cadena de texto' });
    }

    // Validación de seguridad: prevenir directory traversal
    const normalizedPath = path.posix.normalize(pathToProcess);
    if (normalizedPath.includes('..') || normalizedPath.startsWith('/')) {
      return res.status(403).json({ error: 'Path no permitido' });
    }

    // Validar que sea del prefijo permitido (intro images)
    const allowedPrefix = 'assets/ImagesBackgroundHome/intro/';
    if (!normalizedPath.startsWith(allowedPrefix)) {
      return res.status(403).json({ error: 'Solo se permiten imágenes de introducción' });
    }

    // Validar extensión (JPG/JPEG)
    const ext = path.extname(normalizedPath).toLowerCase();
    if (ext !== '.jpg' && ext !== '.jpeg') {
      return res.status(400).json({ error: 'Solo se permiten imágenes JPG/JPEG' });
    }

    // Construir ruta completa con public/
    const fullPath = `public/${normalizedPath}`;

    // Obtener desde cache o filesystem
    const { buffer: imageBuffer, cacheStatus } = await getCachedImageWithStatus(fullPath);

    if (!imageBuffer) {
      return res.status(404).json({ error: 'Imagen no encontrada', path: normalizedPath });
    }

    // Headers optimizados
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Content-Length', imageBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable'); // 7 días
    res.setHeader('ETag', `"${normalizedPath}-${imageBuffer.length}"`);
    res.setHeader('X-Cache', cacheStatus || 'MISS');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

    console.log(`[IMAGE_PROXY] Imagen local: ${normalizedPath} - Cache: ${cacheStatus}`);
    return res.status(200).send(imageBuffer);

  } catch (error) {
    console.error('[IMAGE_PROXY] Error imagen local:', error);

    if (error.code === 'ENOENT') {
      return res.status(404).json({ error: 'Imagen no encontrada' });
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ 
      error: 'Error al procesar la imagen',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
}

/**
 * Maneja imágenes de Contabo S3
 */
async function handleContaboImage(urlParam, res) {
  try {
    // Decodificar URL
    let decodedUrl;
    try {
      decodedUrl = decodeURIComponent(Array.isArray(urlParam) ? urlParam[0] : urlParam);
    } catch {
      return res.status(400).json({ error: 'URL inválida' });
    }

    // Validar que sea URL de Contabo
    if (!isValidContaboUrl(decodedUrl)) {
      return res.status(403).json({ error: 'Solo URLs de Contabo permitidas' });
    }

    // Descargar desde Contabo
    let imageBuffer;
    try {
      imageBuffer = await fetchImageFromContabo(decodedUrl);
    } catch (error) {
      console.error('[IMAGE_PROXY] Error descargando Contabo:', decodedUrl, error.message);
      // Retornar placeholder en lugar de error
      const ext = getFileExtension(decodedUrl);
      res.setHeader('Content-Type', getMimeType(ext));
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.setHeader('X-Error', 'Contabo unavailable');
      res.setHeader('Access-Control-Allow-Origin', '*');
      return res.status(200).send(createPlaceholder());
    }

    // Headers optimizados
    const ext = getFileExtension(decodedUrl);
    res.setHeader('Content-Type', getMimeType(ext));
    res.setHeader('Content-Length', imageBuffer.length);
    res.setHeader('Cache-Control', `public, max-age=${CACHE_TTL}, immutable`);
    res.setHeader('X-Cache', 'MISS');
    res.setHeader('X-Image-Size', imageBuffer.length);
    
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');
    res.setHeader('Access-Control-Max-Age', '86400');

    // Security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');

    console.log(`[IMAGE_PROXY] Imagen Contabo: ${decodedUrl} - Size: ${imageBuffer.length} bytes`);
    return res.status(200).send(imageBuffer);

  } catch (error) {
    console.error('[IMAGE_PROXY] Error imagen Contabo:', error);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ error: 'Error interno del servidor' });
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
