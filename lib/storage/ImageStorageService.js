/**
 * =========================================
 * SERVICIO PRINCIPAL: ALMACENAMIENTO DE IMÁGENES
 * =========================================
 * 
 * Interfaz unificada para gestión de imágenes.
 * Abstrae el proveedor de almacenamiento (Contabo, Cloudflare R2, Bunny CDN, etc.)
 * permitiendo migración fácil entre servicios.
 * 
 * USO EN EL CÓDIGO:
 * ```javascript
 * import ImageStorage from '@/lib/storage/ImageStorageService';
 * 
 * // Obtener URL del proxy
 * const proxyUrl = ImageStorage.getProxyUrl(contaboUrl);
 * 
 * // Descargar imagen (usado internamente por el proxy)
 * const buffer = await ImageStorage.downloadImage(url);
 * 
 * // Generar signed URL
 * const signedUrl = await ImageStorage.getSignedUrl(key);
 * ```
 * 
 * @module lib/storage/ImageStorageService
 * @created 2026-02-09
 * @updated 2026-02-10 (eliminado cache de imágenes)
 */

import { STORAGE_PROVIDER, getActiveProviderConfig } from './config.js';
import ContaboAdapter from './adapters/ContaboAdapter.js';

/**
 * Mapa de adaptadores por provider
 */
const ADAPTERS = {
  'contabo': ContaboAdapter,
  // Futuros providers:
  // 'cloudflare-r2': CloudflareR2Adapter,
  // 'bunny-cdn': BunnyCDNAdapter,
  // 'digitalocean-spaces': DigitalOceanAdapter
};

/**
 * Control de concurrencia para descargas
 */
let activeDownloads = 0;
const downloadQueue = [];

async function queueDownload(adapter, url) {
  const config = getActiveProviderConfig();
  
  return new Promise((resolve, reject) => {
    downloadQueue.push(async () => {
      activeDownloads++;
      try {
        const result = await adapter.downloadImage(url);
        resolve(result);
      } catch (error) {
        reject(error);
      } finally {
        activeDownloads--;
        processQueue();
      }
    });
    processQueue();
  });
  
  function processQueue() {
    while (downloadQueue.length > 0 && activeDownloads < config.maxConcurrentDownloads) {
      const task = downloadQueue.shift();
      task().catch(() => {}); // Errores manejados por Promise
    }
  }
}

/**
 * Clase principal del servicio de almacenamiento
 */
class ImageStorageService {
  constructor() {
    this.adapter = null;
    this._initializeAdapter();
  }

  /**
   * Inicializa el adaptador según el provider configurado
   * @private
   */
  _initializeAdapter() {
    const AdapterClass = ADAPTERS[STORAGE_PROVIDER];
    
    if (!AdapterClass) {
      throw new Error(`Adaptador para '${STORAGE_PROVIDER}' no encontrado. Providers disponibles: ${Object.keys(ADAPTERS).join(', ')}`);
    }
    
    const config = getActiveProviderConfig();
    this.adapter = new AdapterClass({
      timeoutMs: config.timeoutMs,
      maxRetries: config.maxRetries,
      retryDelayBase: config.retryDelayBase
    });
    
    console.log(`[IMAGE STORAGE] Inicializado con provider: ${STORAGE_PROVIDER}`);
  }

  /**
   * Construye URL del proxy interno de Next.js
   * @param {string} imageUrl - URL original de la imagen
   * @returns {string} URL del proxy (/api/images/proxy?url=...)
   */
  getProxyUrl(imageUrl) {
    if (!imageUrl) return '';
    
    // Si ya es una URL del proxy, retornarla sin modificar
    if (imageUrl.includes('/api/images/proxy')) {
      return imageUrl;
    }
    
    // Construir URL del proxy
    const encodedUrl = encodeURIComponent(imageUrl);
    return `/api/images/proxy?url=${encodedUrl}`;
  }

  /**
   * Descarga una imagen con reintentos y control de concurrencia
   * @param {string} url - URL de la imagen (puede ser pública o signed)
   * @returns {Promise<Buffer>} Buffer de la imagen
   */
  async downloadImage(url) {
    // Descargar con control de concurrencia (sin cache)
    console.log(`[IMAGE STORAGE] 📥 Descargando (${STORAGE_PROVIDER}): ${url.substring(0, 60)}...`);
    
    try {
      const buffer = await queueDownload(this.adapter, url);
      console.log(`[IMAGE STORAGE] ✅ Descargado: ${buffer.length} bytes`);
      return buffer;
    } catch (error) {
      console.error(`[IMAGE STORAGE] ❌ Error descargando: ${error.message || error.statusCode}`);
      throw error;
    }
  }

  /**
   * Genera una signed URL temporal
   * @param {string} urlOrKey - URL completa o key del archivo
   * @param {number} expiresIn - Tiempo de expiración en segundos
   * @returns {Promise<string>} URL firmada
   */
  async getSignedUrl(urlOrKey, expiresIn = 21600) {
    return await this.adapter.getSignedUrl(urlOrKey, expiresIn);
  }

  /**
   * Construye URL pública (si el bucket es público)
   * @param {string} key - Key del archivo en el storage
   * @returns {string} URL pública
   */
  buildPublicUrl(key) {
    return this.adapter.buildPublicUrl(key);
  }

  /**
   * Valida que una URL sea del provider activo
   * @param {string} url - URL a validar
   * @returns {boolean}
   */
  isValidUrl(url) {
    return this.adapter.isValidUrl(url);
  }

  /**
   * Obtiene información del servicio y adaptador activo
   * @returns {Object} Información del servicio
   */
  getInfo() {
    return {
      service: 'ImageStorageService',
      provider: STORAGE_PROVIDER,
      adapter: this.adapter.getInfo()
    };
  }

  /**
   * Crea un placeholder PNG 1x1 transparente
   * @returns {Buffer} Buffer del placeholder
   */
  createPlaceholder() {
    return Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
  }
}

// =========================================
// EXPORTACIÓN (SINGLETON)
// =========================================

let serviceInstance = null;

function getImageStorageService() {
  if (!serviceInstance) {
    serviceInstance = new ImageStorageService();
  }
  return serviceInstance;
}

// Exportar instancia única
export default getImageStorageService();

// También exportar la clase para testing
export { ImageStorageService, getImageStorageService };
