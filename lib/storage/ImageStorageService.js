/**
 * =========================================
 * SERVICIO PRINCIPAL: ALMACENAMIENTO DE IMÁGENES
 * =========================================
 * 
 * Interfaz unificada para gestión de imágenes.
 * Abstrae el proveedor de almacenamiento (Cloudflare R2, Bunny CDN, etc.)
 * permitiendo migración fácil entre servicios.
 * 
 * USO EN EL CÓDIGO:
 * ```javascript
 * import ImageStorage from '@/lib/storage/ImageStorageService';
 * 
 * // Obtener URL del proxy
 * const proxyUrl = ImageStorage.getProxyUrl(imageUrl);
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
import CloudflareR2Adapter from './adapters/CloudflareR2Adapter.js';

/**
 * Mapa de adaptadores por provider
 */
const ADAPTERS = {
  'cloudflare-r2': CloudflareR2Adapter,
  // Futuros providers:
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
      retryDelayBase: config.retryDelayBase,
      requestBudgetMs: config.requestBudgetMs
    });
    
    // Storage inicializado (logging removido por spam)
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
    // Descargando imagen (logging removido por spam)
    
    try {
      const buffer = await queueDownload(this.adapter, url);
      // Imagen descargada (logging removido por spam)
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
    if (this.adapter.isValidUrl(url)) {
      return true;
    }

    return Object.entries(ADAPTERS).some(([provider, AdapterClass]) => {
      if (provider === STORAGE_PROVIDER) return false;

      try {
        const config = getActiveProviderConfig();
        const adapter = new AdapterClass({
          timeoutMs: config.timeoutMs,
          maxRetries: config.maxRetries,
          retryDelayBase: config.retryDelayBase,
        });
        return adapter.isValidUrl(url);
      } catch {
        return false;
      }
    });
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
   * Sube una imagen (delegada al adaptador activo)
   * @param {Buffer|File} file - Archivo a subir
   * @param {string} folder - Carpeta destino
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Información de la imagen subida
   */
  async uploadImage(file, folder = 'uploads', options = {}) {
    try {
      if (!this.adapter.uploadImage) {
        throw new Error(`Adapter ${STORAGE_PROVIDER} no soporta uploadImage`);
      }
      return await this.adapter.uploadImage(file, folder, options);
    } catch (error) {
      console.error('[ImageStorageService] Error en uploadImage:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Sube una imagen con variantes (thumb, medium, large)
   * @param {Buffer|File} file - Archivo a subir
   * @param {string} folder - Carpeta destino
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Información de todas las variantes
   */
  async uploadImageWithVariants(file, folder = 'uploads', options = {}) {
    try {
      if (!this.adapter.uploadImageWithVariants) {
        throw new Error(`Adapter ${STORAGE_PROVIDER} no soporta uploadImageWithVariants`);
      }
      return await this.adapter.uploadImageWithVariants(file, folder, options);
    } catch (error) {
      console.error('[ImageStorageService] Error en uploadImageWithVariants:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Elimina una imagen por key
   * @param {string} key - Key del archivo en storage
   * @returns {Promise<Object>} Resultado de la operación
   */
  async deleteImage(key) {
    try {
      if (!this.adapter.deleteImage) {
        throw new Error(`Adapter ${STORAGE_PROVIDER} no soporta deleteImage`);
      }
      return await this.adapter.deleteImage(key);
    } catch (error) {
      console.error('[ImageStorageService] Error en deleteImage:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Elimina una imagen por URL
   * @param {string} url - URL completa de la imagen
   * @returns {Promise<Object>} Resultado de la operación
   */
  async deleteImageByUrl(url) {
    try {
      if (!this.adapter.deleteImageByUrl) {
        throw new Error(`Adapter ${STORAGE_PROVIDER} no soporta deleteImageByUrl`);
      }
      return await this.adapter.deleteImageByUrl(url);
    } catch (error) {
      console.error('[ImageStorageService] Error en deleteImageByUrl:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Lista imágenes en una carpeta
   * @param {string} folder - Carpeta a listar
   * @returns {Promise<Object>} Lista de imágenes
   */
  async listImages(folder = 'uploads') {
    try {
      if (!this.adapter.listImages) {
        throw new Error(`Adapter ${STORAGE_PROVIDER} no soporta listImages`);
      }
      return await this.adapter.listImages(folder);
    } catch (error) {
      console.error('[ImageStorageService] Error en listImages:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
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
