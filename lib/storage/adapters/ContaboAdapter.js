/**
 * =========================================
 * ADAPTADOR: CONTABO S3 STORAGE
 * =========================================
 * 
 * Implementación específica para Contabo Object Storage.
 * Contiene TODA la lógica de conexión, autenticación, descarga y manejo de errores.
 * 
 * PARA MIGRAR A OTRO PROVEEDOR:
 * - Crea un nuevo adapter (ej: CloudflareR2Adapter.js)
 * - Implementa los mismos métodos (downloadImage, getSignedUrl, buildPublicUrl)
 * - Cambia STORAGE_PROVIDER en config.js
 * 
 * @module lib/storage/adapters/ContaboAdapter
 * @created 2026-02-09
 */

import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import https from 'https';
import { PROVIDER_CONFIGS } from '../config.js';
import { getCachedImage, setCachedImage } from '../../../backend/cache/contaboImageCache.js';

/**
 * Cliente S3 para Contabo (singleton)
 */
let s3ClientInstance = null;

function getS3Client() {
  if (!s3ClientInstance) {
    const config = PROVIDER_CONFIGS.contabo;
    
    s3ClientInstance = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      forcePathStyle: true, // Necesario para Contabo
      credentials: {
        accessKeyId: config.credentials.accessKeyId,
        secretAccessKey: config.credentials.secretAccessKey
      }
    });
  }
  
  return s3ClientInstance;
}

/**
 * Adaptador para Contabo S3
 */
export class ContaboAdapter {
  constructor(options = {}) {
    this.config = PROVIDER_CONFIGS.contabo;
    this.timeoutMs = options.timeoutMs || 20000;
    this.maxRetries = options.maxRetries || 5;
    this.retryDelayBase = options.retryDelayBase || 3000;
    this.s3Client = getS3Client();
  }

  /**
   * Extrae el key de S3 desde una URL completa de Contabo
   * @param {string} url - URL completa (ej: https://usc1.contabostorage.com/paseocomercio/tiendas/123.jpg)
   * @returns {string} Key (ej: tiendas/123.jpg)
   */
  extractKeyFromUrl(url) {
    try {
      const urlObj = new URL(url);
      // Path format: /bucketName/key/path/file.jpg
      const pathParts = urlObj.pathname.split('/').filter(Boolean);
      if (pathParts[0] === this.config.bucketName) {
        return pathParts.slice(1).join('/'); // Remueve el bucket name
      }
      return pathParts.join('/');
    } catch {
      return null;
    }
  }

  /**
   * Construye URL pública de Contabo
   * @param {string} key - Key del archivo en S3
   * @returns {string} URL pública
   */
  buildPublicUrl(key) {
    return `${this.config.endpoint}/${this.config.bucketName}/${key}`;
  }

  /**
   * Genera una signed URL temporal para acceso privado
   * @param {string} url - URL completa o key de S3
   * @param {number} expiresIn - Tiempo de expiración en segundos (default: 21600 = 6 horas)
   * @returns {Promise<string>} URL firmada
   */
  async getSignedUrl(url, expiresIn = 21600) {
    try {
      // Si es una URL completa, extraer el key
      const key = url.includes('http') ? this.extractKeyFromUrl(url) : url;
      
      if (!key) {
        throw new Error('No se pudo extraer el key de la URL');
      }

      const command = new GetObjectCommand({
        Bucket: this.config.bucketName,
        Key: key
      });

      const signedUrl = await getSignedUrl(this.s3Client, command, { expiresIn });
      return signedUrl;
    } catch (error) {
      console.error('[CONTABO ADAPTER] Error generando signed URL:', error.message);
      throw error;
    }
  }

  /**
   * Valida que una URL sea de Contabo
   * @param {string} url - URL a validar
   * @returns {boolean}
   */
  isValidUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.hostname === this.config.domain && parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  /**
   * Extrae la URL base sin parámetros de query
   * Útil para usar como key estable del cache
   * @param {string} url - URL completa (posiblemente con X-Amz-* params)
   * @returns {string} URL base sin query params
   */
  getBaseUrl(url) {
    try {
      const urlObj = new URL(url);
      return `${urlObj.protocol}//${urlObj.hostname}${urlObj.pathname}`;
    } catch {
      return url;
    }
  }

  /**
   * Descarga una imagen desde Contabo con reintentos y manejo de rate limiting
   * Usa cache interno de contaboImageCache para evitar descargas repetidas
   * 
   * @param {string} url - URL firmada de la imagen
   * @param {number} retryCount - Contador de reintentos (uso interno)
   * @returns {Promise<Buffer>} Buffer de la imagen
   */
  async downloadImage(url, retryCount = 0) {
    // ✅ Usar URL base (sin parámetros) como key del cache
    const cacheKey = this.getBaseUrl(url);
    
    // ✅ VERIFICAR CACHE PRIMERO (sin afectar lógica existente)
    const cachedBuffer = getCachedImage(cacheKey);
    if (cachedBuffer) {
      return Promise.resolve(cachedBuffer);
    }

    return new Promise((resolve, reject) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

      https.get(url, { timeout: this.timeoutMs }, (res) => {
        clearTimeout(timeoutId);

        // Manejar redirects (3xx)
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          if (retryCount < this.maxRetries) {
            return this.downloadImage(res.headers.location, retryCount + 1)
              .then(resolve)
              .catch(reject);
          }
          return reject(new Error(`Demasiados redirects: ${res.statusCode}`));
        }

        // Manejar rate limiting (429) con backoff exponencial LARGO
        if (res.statusCode === 429) {
          clearTimeout(timeoutId);
          if (retryCount < this.maxRetries) {
            // Backoff exponencial agresivo: 6s, 12s, 24s, 48s...
            const delayMs = this.retryDelayBase * Math.pow(2, retryCount + 1);
            console.warn(`[CONTABO ADAPTER] ⏳ Rate limit (429). Reintento ${retryCount + 1}/${this.maxRetries} en ${delayMs / 1000}s`);
            
            setTimeout(() => {
              this.downloadImage(url, retryCount + 1)
                .then(resolve)
                .catch(reject);
            }, delayMs);
            return;
          }
          return reject({ statusCode: 429, message: 'Too Many Requests - Rate limit excedido después de reintentos' });
        }

        // Manejar errores del servidor (503, 500, etc.)
        if (res.statusCode === 503) {
          clearTimeout(timeoutId);
          if (retryCount < this.maxRetries) {
            const delayMs = this.retryDelayBase * Math.pow(2, retryCount);
            console.warn(`[CONTABO ADAPTER] ⏳ Servicio no disponible (503). Reintento ${retryCount + 1}/${this.maxRetries} en ${delayMs / 1000}s`);
            
            setTimeout(() => {
              this.downloadImage(url, retryCount + 1)
                .then(resolve)
                .catch(reject);
            }, delayMs);
            return;
          }
          return reject({ statusCode: 503, message: 'Service Unavailable - Contabo temporalmente no disponible' });
        }

        // Rechazar si no es 200 OK
        if (res.statusCode !== 200) {
          clearTimeout(timeoutId);
          return reject({ statusCode: res.statusCode, message: `HTTP ${res.statusCode}` });
        }

        // Descargar imagen
        const chunks = [];
        let size = 0;
        const maxSize = 10 * 1024 * 1024; // 10MB

        res.on('data', (chunk) => {
          size += chunk.length;
          if (size > maxSize) {
            res.destroy();
            reject(new Error('Imagen demasiado grande (>10MB)'));
          } else {
            chunks.push(chunk);
          }
        });

        res.on('end', () => {
          clearTimeout(timeoutId);
          const buffer = Buffer.concat(chunks);
          
          // ✅ GUARDAR EN CACHE usando URL base (sin parámetros de firma)
          try {
            setCachedImage(cacheKey, buffer);
            console.log(`[CONTABO ADAPTER] ✓ Imagen cacheada: ${cacheKey.substring(0, 60)}...`);
          } catch (cacheError) {
            console.warn('[CONTABO ADAPTER] Advertencia al guardar en cache:', cacheError.message);
            // Continuar aunque falle el cache (no es crítico)
          }
          
          resolve(buffer);
        });

        res.on('error', (err) => {
          clearTimeout(timeoutId);
          reject(err);
        });

      }).on('error', (err) => {
        clearTimeout(timeoutId);
        
        // Reintentar en caso de errores de red
        if (retryCount < this.maxRetries) {
          const delay = this.retryDelayBase * Math.pow(2, retryCount) + Math.random() * 1000;
          console.log(`[CONTABO ADAPTER] ⏳ Error de red. Reintento ${retryCount + 1}/${this.maxRetries} en ${Math.round(delay)}ms: ${err.message}`);
          
          setTimeout(() => {
            this.downloadImage(url, retryCount + 1)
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
   * Obtiene metadata del adaptador
   */
  getInfo() {
    return {
      provider: 'contabo',
      name: 'Contabo Object Storage',
      endpoint: this.config.endpoint,
      bucket: this.config.bucketName,
      region: this.config.region,
      maxRetries: this.maxRetries,
      timeoutMs: this.timeoutMs
    };
  }
}

export default ContaboAdapter;
