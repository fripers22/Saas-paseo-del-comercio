/**
 * =========================================
 * API ROUTE: UNIFIED IMAGE PROXY
 * =========================================
 *
 * Proxy unificado para servir tanto imágenes locales (intro) 
 * como remotas (almacenamiento externo) con:
 * - Control de concurrencia y rate limiting
 * - CORS habilitado
 * - Reintentos automáticos con backoff exponencial
 * - Fallbacks seguros
 * - Validación de URLs
 * 
 * ARQUITECTURA CENTRALIZADA:
 * Usa ImageStorageService para abstraer el proveedor de almacenamiento.
 * Para migrar entre proveedores (Cloudflare R2, Bunny CDN, etc.),
 * solo cambia el adaptador en lib/storage/
 *
 * @route GET /api/images/proxy?url=<encoded_url> (almacenamiento externo)
 * @route GET /api/images/proxy?path=<encoded_path> (imágenes locales/intro)
 * @returns {Buffer} Imagen sin cache (solo cache de datos en servidor)
 * @author Comercio en Santander
 * @created 2026-02-07
 * @updated 2026-02-10 (eliminado cache de imágenes)
 */

import { URL } from 'url';
import crypto from 'crypto';
import { getCachedImageWithStatus } from '../../../backend/node-cache/imageCache.js';
import { getVariantImageCache } from '../../../backend/cache/variantImageCache.js';
import { CacheKeyBuilder } from '../../../backend/cache/CacheKeyBuilder.js';
import path from 'path';
import ImageStorage from '../../../lib/storage/ImageStorageService.js';

const REMOTE_CACHE_HEADER = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400';
const R2_PUBLIC_CACHE_HEADER = 'public, max-age=31536000, immutable, must-revalidate';
const LOCAL_CACHE_HEADER = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=300';
const SHORT_CACHE_HEADER = 'public, max-age=60, s-maxage=300, stale-while-revalidate=30';
const REMOTE_DOWNLOAD_SLA_MS = Number(process.env.IMAGE_PROXY_DOWNLOAD_SLA_MS || 12000);
const IMAGE_PROXY_VERBOSE_LOGS = process.env.VERBOSE_LOGS === 'true';

function buildEtag(imageBuffer) {
  const hash = crypto.createHash('sha256').update(imageBuffer).digest('hex').slice(0, 16);
  return `"${hash}"`;
}

function isPublicR2Url(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.endsWith('.r2.dev');
  } catch {
    return false;
  }
}

function getRemoteCacheHeader(url, hasSignedParams) {
  if (isPublicR2Url(url) && !hasSignedParams) {
    return R2_PUBLIC_CACHE_HEADER;
  }
  return REMOTE_CACHE_HEADER;
}

/**
 * Construye URLs degradadas para fallback automático
 * Si la imagen large falla, intenta medium, luego thumb
 * @param {string} url - URL original a degradar
 * @returns {Array<string>} Array de URLs para intentar en orden
 */
function getDowngradedUrls(url) {
  const downgrades = [];
  
  // Reemplazar variantes conocidas
  if (url.includes('-large')) {
    downgrades.push(url.replace(/-large(?=[.-]|$)/i, '-medium'));
    downgrades.push(url.replace(/-large(?=[.-]|$)/i, '-thumb'));
  } else if (url.includes('-medium')) {
    downgrades.push(url.replace(/-medium(?=[.-]|$)/i, '-thumb'));
  }
  
  return downgrades;
}

// =========================================
// UTILIDADES
// =========================================

/**
 * Clase helper para respuestas HTTP consistentes sin repetición
 */
class ResponseBuilder {
  static headers(mimeType, buffer, cacheHeader) {
    return {
      'Content-Type': mimeType,
      'Content-Length': buffer.length,
      'Cache-Control': cacheHeader,
      'ETag': buildEtag(buffer),
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    };
  }
  
  static withVary(headers, fields = ['Accept']) {
    return { ...headers, 'Vary': fields.join(', ') };
  }
  
  static withCors(headers, methodsExtra = '') {
    const methods = `GET, HEAD, OPTIONS${methodsExtra ? ', ' + methodsExtra : ''}`;
    return {
      ...headers,
      'Access-Control-Allow-Methods': methods,
      'Access-Control-Allow-Headers': 'Content-Type, Range',
      'Access-Control-Max-Age': '86400',
    };
  }
  
  static applyToResponse(res, headers) {
    Object.entries(headers).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        res.setHeader(key, value);
      }
    });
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

function withTimeout(promise, timeoutMs, errorMessage) {
  let timeoutId;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(errorMessage));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timeoutId);
  });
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
      return handleLocalImage(req, imagePath, res);
    }

    // ===== CASO 2: IMÁGENES REMOTAS (almacenamiento externo) =====
    if (url) {
      return handleRemoteImage(req, url, res);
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
async function handleLocalImage(req, imagePath, res) {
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

    // Validar extensión (JPG/JPEG/PNG)
    const ext = path.extname(normalizedPath).toLowerCase();
    if (ext !== '.jpg' && ext !== '.jpeg' && ext !== '.png') {
      return res.status(400).json({ error: 'Solo se permiten imágenes JPG/JPEG/PNG' });
    }

    // Construir ruta completa con public/
    const fullPath = `public/${normalizedPath}`;

    // Obtener desde cache o filesystem
    const { buffer: imageBuffer, cacheStatus } = await getCachedImageWithStatus(fullPath);

    if (!imageBuffer) {
      return res.status(404).json({ error: 'Imagen no encontrada', path: normalizedPath });
    }

    // Headers con cache moderado para assets locales (permite refresco en cambios)
    res.setHeader('Content-Type', getMimeType(ext.slice(1)));
    res.setHeader('Content-Length', imageBuffer.length);
    res.setHeader('Cache-Control', LOCAL_CACHE_HEADER);
    res.setHeader('X-Cache', cacheStatus || 'MISS');

    const etag = buildEtag(imageBuffer);
    res.setHeader('ETag', etag);

    if (req.headers['if-none-match'] === etag) {
      return res.status(304).end();
    }
    
    // CORS y security headers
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
 * Maneja imágenes del almacenamiento externo (Cloudflare R2 y compatibles)
 * Usa VariantImageCache para reutilizar entre variantes
 */
async function handleRemoteImage(req, urlParam, res) {
  const variantCache = getVariantImageCache();
  
  try {
    // Decodificar URL
    let decodedUrl;
    try {
      decodedUrl = decodeURIComponent(Array.isArray(urlParam) ? urlParam[0] : urlParam);
    } catch {
      return res.status(400).json({ error: 'URL inválida' });
    }

    // Validar que sea URL válida del proveedor activo
    if (!ImageStorage.isValidUrl(decodedUrl)) {
      return res.status(403).json({ error: 'URL no permitida para el proveedor de almacenamiento' });
    }

    // ===== INTENTA CACHE PRIMERO (por variante) =====
    const cachedImage = await variantCache.getImageByUrl(decodedUrl);
    if (cachedImage) {
      const ext = getFileExtension(decodedUrl);
      const headers = ResponseBuilder.headers(
        getMimeType(ext),
        cachedImage,
        getRemoteCacheHeader(decodedUrl, CacheKeyBuilder.isSignedUrl(decodedUrl))
      );
      headers['X-Cache'] = 'HIT';
      
      const etag = headers['ETag'];
      if (req.headers['if-none-match'] === etag) {
        ResponseBuilder.applyToResponse(res, headers);
        return res.status(304).end();
      }
      
      ResponseBuilder.applyToResponse(res, ResponseBuilder.withCors(headers));
      console.log(`[IMAGE_PROXY] Cache HIT: ${decodedUrl.substring(0, 80)}...`);
      return res.status(200).send(cachedImage);
    }

    // ===== PREPARAR URLs PARA FALLBACK =====
    let finalUrl = decodedUrl;
    let publicCandidateUrl = null;
    
    const hasSignedParams = CacheKeyBuilder.isSignedUrl(decodedUrl);
    const isPublicR2 = CacheKeyBuilder.isPublicR2Url(decodedUrl);

    // Generar signed URL si necesario
    if (!hasSignedParams && !isPublicR2) {
      const extractedKey = ImageStorage.extractKeyFromUrl
        ? ImageStorage.extractKeyFromUrl(decodedUrl)
        : null;

      if (extractedKey && ImageStorage.buildPublicUrl) {
        publicCandidateUrl = ImageStorage.buildPublicUrl(extractedKey);
      }

      try {
        finalUrl = await ImageStorage.getSignedUrl(decodedUrl, 21600);
      } catch (signError) {
        console.error('[IMAGE_PROXY] Error generando signed URL:', signError.message);
      }
    }

    // Construir lista de URLs a intentar (fallback cascading)
    const urlsToAttempt = [];
    if (publicCandidateUrl && publicCandidateUrl !== finalUrl) {
      urlsToAttempt.push(publicCandidateUrl);
    }
    urlsToAttempt.push(finalUrl);
    const downgradedUrls = getDowngradedUrls(finalUrl);
    if (downgradedUrls.length > 0) {
      urlsToAttempt.push(...downgradedUrls);
    }

    let imageBuffer;
    let usedUrl = finalUrl;
    let lastError = null;

    // Intentar descargar con fallback automático
    for (let attemptIndex = 0; attemptIndex < urlsToAttempt.length; attemptIndex++) {
      const urlAttempt = urlsToAttempt[attemptIndex];
      const isDowngrade = attemptIndex > 0;

      try {
        imageBuffer = await withTimeout(
          ImageStorage.downloadImage(urlAttempt),
          REMOTE_DOWNLOAD_SLA_MS,
          `Timeout ${REMOTE_DOWNLOAD_SLA_MS}ms`
        );
        usedUrl = urlAttempt;
        if (isDowngrade && IMAGE_PROXY_VERBOSE_LOGS) {
          console.log(`[IMAGE_PROXY] ✅ Fallback exitoso a ${isDowngrade ? 'resolución inferior' : 'resolución normal'}`);
        }
        break;
      } catch (error) {
        lastError = error;
        const statusCode = error?.statusCode;
        const isClientError = statusCode === 403 || statusCode === 404;
        const isTimeoutError = error?.message?.includes('Timeout');

        if (IMAGE_PROXY_VERBOSE_LOGS) {
          if (isDowngrade) {
            console.log(`[IMAGE_PROXY] 🔄 Intentando fallback: ${statusCode || error?.message}`);
          } else {
            console.error(`[IMAGE_PROXY] ❌ Error descargando imagen (intento ${attemptIndex + 1}): ${statusCode || error?.message}`);
          }
        }

        const shouldRetryWithDowngrade = (isClientError || isTimeoutError) && attemptIndex < urlsToAttempt.length - 1;
        
        if (!shouldRetryWithDowngrade) {
          break;
        }
      }
    }

    // Manejo de fallos definitivos
    if (!imageBuffer) {
      if (IMAGE_PROXY_VERBOSE_LOGS) {
        console.error('[IMAGE_PROXY] ❌ Fallo definitivo:', lastError?.message || lastError?.statusCode);
      }
      
      // Intentar regenerar signed URL si corresponde
      if (!hasSignedParams && !isPublicR2 && lastError?.statusCode !== 404) {
        try {
          if (IMAGE_PROXY_VERBOSE_LOGS) {
            console.log('[IMAGE_PROXY] 🔄 Regenerando Signed URL...');
          }
          finalUrl = await ImageStorage.getSignedUrl(decodedUrl, 21600);
          
          imageBuffer = await withTimeout(
            ImageStorage.downloadImage(finalUrl),
            REMOTE_DOWNLOAD_SLA_MS,
            `Timeout ${REMOTE_DOWNLOAD_SLA_MS}ms`
          );
          
          if (IMAGE_PROXY_VERBOSE_LOGS) {
            console.log(`[IMAGE_PROXY] ✅ Recuperado tras regenerar signed URL`);
          }
          usedUrl = finalUrl;
        } catch (retryError) {
          if (IMAGE_PROXY_VERBOSE_LOGS) {
            console.error('[IMAGE_PROXY] ❌ Fallo tras regenerar:', retryError.message);
          }
          // Fallback a placeholder
          const ext = getFileExtension(decodedUrl);
          res.setHeader('Content-Type', getMimeType(ext));
          res.setHeader('Cache-Control', SHORT_CACHE_HEADER);
          res.setHeader('X-Error', 'Storage temporarily unavailable');
          res.setHeader('X-Image-Fallback-Reason', lastError?.statusCode === 404 ? 'NotFound' : 'Unavailable');
          res.setHeader('Access-Control-Allow-Origin', '*');
          return res.status(200).send(ImageStorage.createPlaceholder());
        }
      } else {
        // No se puede regenerar, devolver placeholder
        const ext = getFileExtension(decodedUrl);
        res.setHeader('Content-Type', getMimeType(ext));
        res.setHeader('Cache-Control', SHORT_CACHE_HEADER);
        res.setHeader('X-Error', 'Storage temporarily unavailable');
        res.setHeader('X-Image-Fallback-Reason', lastError?.statusCode === 404 ? 'NotFound' : 'Unavailable');
        res.setHeader('Access-Control-Allow-Origin', '*');
        return res.status(200).send(ImageStorage.createPlaceholder());
      }
    }

    // ===== RESPUESTA EXITOSA =====
    const ext = getFileExtension(decodedUrl);
    const headers = ResponseBuilder.headers(
      getMimeType(ext),
      imageBuffer,
      getRemoteCacheHeader(decodedUrl, hasSignedParams)
    );
    
    if (usedUrl !== finalUrl) {
      headers['X-Image-Fallback'] = 'true';
    }
    headers['X-Image-Size'] = imageBuffer.length;
    headers['X-Cache'] = 'MISS';
    
    // Guardar en cache por variante
    await variantCache.setImageByUrl(decodedUrl, imageBuffer);
    
    const etag = headers['ETag'];
    if (req.headers['if-none-match'] === etag) {
      ResponseBuilder.applyToResponse(res, headers);
      return res.status(304).end();
    }

    ResponseBuilder.applyToResponse(res, ResponseBuilder.withCors(headers));
    console.log(`[IMAGE_PROXY] Cache MISS: ${decodedUrl.substring(0, 80)}...`);
    return res.status(200).send(imageBuffer);

  } catch (error) {
    console.error('[IMAGE_PROXY] Error general:', error);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ error: 'Error interno' });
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