/**
 * =========================================
 * ADAPTADOR: CLOUDFLARE R2 STORAGE
 * =========================================
 *
 * Implementación específica para Cloudflare R2 (S3-compatible).
 * Soporta URLs legacy durante migraciones sin cambiar URLs en BD.
 *
 * @module lib/storage/adapters/CloudflareR2Adapter
 */

import { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import https from 'https';
import { PROVIDER_CONFIGS } from '../config.js';
import { generateVariants } from '../../../backend/storage/image-processor.js';
import { getCachedImage, setCachedImage } from '../../../backend/cache/imageStorageCache.js';

let s3ClientInstance = null;
const inFlightDownloads = new Map();

/**
 * HTTP Agent reutilizable con keepAlive para evitar agotamiento de conexiones.
 * Mantiene un pool de conexiones TCP abiertas y las reutiliza,
 * evitando el límite de file descriptors del sistema operativo.
 */
const httpsAgent = new https.Agent({
  keepAlive: true,           // Reutilizar conexiones TCP
  keepAliveMsecs: 30000,     // Mantener vivas por 30s
  maxSockets: 50,            // Máximo 50 conexiones simultáneas por host
  maxFreeSockets: 10,        // Mantener 10 conexiones libres en el pool
  timeout: 60000,            // Timeout general de socket: 60s
  scheduling: 'lifo'         // Last In First Out (más eficiente para conexiones calientes)
});

function buildEndpoint(config) {
  if (config.endpoint) return config.endpoint;
  if (!config.accountId) return '';
  return `https://${config.accountId}.r2.cloudflarestorage.com`;
}

function getS3Client() {
  if (!s3ClientInstance) {
    const config = PROVIDER_CONFIGS['cloudflare-r2'];

    s3ClientInstance = new S3Client({
      region: config.region || 'auto',
      endpoint: buildEndpoint(config),
      forcePathStyle: true,
      credentials: {
        accessKeyId: config.credentials.accessKeyId,
        secretAccessKey: config.credentials.secretAccessKey,
      },
    });
  }

  return s3ClientInstance;
}

function normalizeHost(value = '') {
  if (!value) return '';
  try {
    return new URL(value).hostname;
  } catch {
    return value.replace(/^https?:\/\//, '').split('/')[0];
  }
}

function readEnv(parts = []) {
  const key = parts.join('_');
  return process.env[key] || '';
}

export class CloudflareR2Adapter {
  constructor(options = {}) {
    this.config = PROVIDER_CONFIGS['cloudflare-r2'];
    this.timeoutMs = options.timeoutMs || 20000;
    this.maxRetries = options.maxRetries || 5;
    this.retryDelayBase = options.retryDelayBase || 1000;
    this.requestBudgetMs = options.requestBudgetMs || 12000;
    this.endpoint = buildEndpoint(this.config);
    this.endpointHost = normalizeHost(this.endpoint);
    this.publicDomainHost = normalizeHost(this.config.publicDomain || '');
    this.legacyStorageHost = normalizeHost(
      process.env.LEGACY_STORAGE_HOST ||
      readEnv(['S3', 'ENDPOINT', 'URL']) ||
      readEnv(['S3', 'BASE', 'URL']) ||
      ''
    );
    this.s3Client = getS3Client();
  }

  extractKeyFromUrl(url) {
    try {
      const parsed = new URL(url);
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      if (pathParts.length === 0) return null;

      const legacyBucketName = process.env.LEGACY_STORAGE_BUCKET || 'paseocomercio';

      if (pathParts[0] === this.config.bucketName) {
        return pathParts.slice(1).join('/');
      }

      if (pathParts[0] === legacyBucketName) {
        return pathParts.slice(1).join('/');
      }

      if (pathParts[0].includes(':')) {
        return pathParts.slice(1).join('/');
      }

      return pathParts.join('/');
    } catch {
      return null;
    }
  }

  buildPublicUrl(key) {
    const normalizedKey = String(key || '').replace(/^\/+/, '');
    if (!normalizedKey) return '';

    if (this.config.publicDomain) {
      return `${this.config.publicDomain.replace(/\/+$/, '')}/${normalizedKey}`;
    }

    return `${this.endpoint}/${this.config.bucketName}/${normalizedKey}`;
  }

  async getSignedUrl(urlOrKey, expiresIn = 21600) {
    try {
      const key = urlOrKey.includes('http') ? this.extractKeyFromUrl(urlOrKey) : urlOrKey;

      if (!key) {
        throw new Error('No se pudo extraer el key de la URL');
      }

      const command = new GetObjectCommand({
        Bucket: this.config.bucketName,
        Key: key,
      });

      return await getSignedUrl(this.s3Client, command, { expiresIn });
    } catch (error) {
      console.error('[R2 ADAPTER] Error generando signed URL:', error.message);
      throw error;
    }
  }

  isValidUrl(url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:') return false;

      const host = parsed.hostname;
      if (host === this.endpointHost) return true;
      if (this.publicDomainHost && host === this.publicDomainHost) return true;

      if (this.legacyStorageHost && host === this.legacyStorageHost) return true;
      if (host.endsWith('.r2.dev')) return true;
      if (host.endsWith('.r2.cloudflarestorage.com')) return true;

      const pathParts = parsed.pathname.split('/').filter(Boolean);
      const legacyBucketName = process.env.LEGACY_STORAGE_BUCKET || 'paseocomercio';
      if (pathParts[0] === legacyBucketName && pathParts.length > 1) return true;

      return false;
    } catch {
      return false;
    }
  }

  async downloadImage(url, retryCount = 0, startedAt = Date.now()) {
    if (Date.now() - startedAt >= this.requestBudgetMs) {
      throw new Error('Request budget agotado descargando imagen');
    }

    const cacheKey = this.getCacheKey(url);
    const cachedBuffer = getCachedImage(cacheKey);
    if (cachedBuffer) {
      return Promise.resolve(cachedBuffer);
    }

    // Deduplicación: evitar múltiples descargas concurrentes del mismo recurso
    const pending = inFlightDownloads.get(cacheKey);
    if (pending) {
      return pending;
    }

    const downloadPromise = new Promise((resolve, reject) => {
      let settled = false;

      const settleReject = (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      };

      const settleResolve = (value) => {
        if (settled) return;
        settled = true;
        resolve(value);
      };

      const req = https.get(url, { 
        timeout: this.timeoutMs,
        agent: httpsAgent 
      }, (res) => {
        clearTimeout(timeoutId);

        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          if (retryCount < this.maxRetries) {
            return this.downloadImage(res.headers.location, retryCount + 1, startedAt)
              .then(settleResolve)
              .catch(settleReject);
          }
          return settleReject(new Error(`Demasiados redirects: ${res.statusCode}`));
        }

        if (res.statusCode === 429 || res.statusCode === 503) {
          if (retryCount < this.maxRetries) {
            const delayMs = this.retryDelayBase * Math.pow(2, retryCount + 1);
            return setTimeout(() => {
              this.downloadImage(url, retryCount + 1, startedAt)
                .then(settleResolve)
                .catch(settleReject);
            }, delayMs);
          }
          return settleReject({ statusCode: res.statusCode, message: `HTTP ${res.statusCode}` });
        }

        if (res.statusCode !== 200) {
          return settleReject({ statusCode: res.statusCode, message: `HTTP ${res.statusCode}` });
        }

        const chunks = [];
        let size = 0;
        const maxSize = 10 * 1024 * 1024;

        res.on('data', (chunk) => {
          size += chunk.length;
          if (size > maxSize) {
            res.destroy();
            settleReject(new Error('Imagen demasiado grande (>10MB)'));
          } else {
            chunks.push(chunk);
          }
        });

        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          try {
            setCachedImage(cacheKey, buffer);
          } catch {
            // continuar aunque falle cache
          }
          settleResolve(buffer);
        });

        res.on('error', (err) => settleReject(err));
      });

      const timeoutId = setTimeout(() => {
        req.destroy(new Error('Timeout descargando imagen'));
      }, this.timeoutMs);

      req.on('error', (err) => {
        clearTimeout(timeoutId);

        const budgetExceeded = Date.now() - startedAt >= this.requestBudgetMs;

        if (!budgetExceeded && retryCount < this.maxRetries) {
          const delay = this.retryDelayBase * Math.pow(2, retryCount) + Math.random() * 500;
          setTimeout(() => {
            this.downloadImage(url, retryCount + 1, startedAt)
              .then(settleResolve)
              .catch(settleReject);
          }, delay);
        } else {
          settleReject(err);
        }
      });
    });

    inFlightDownloads.set(cacheKey, downloadPromise);

    return downloadPromise.finally(() => {
      inFlightDownloads.delete(cacheKey);
    });
  }

  /**
   * Obtiene una cache key canónica por objeto, independiente de firma/query/host.
   * Prioriza key extraída del objeto en storage para evitar fragmentación del cache.
   * @param {string} url - URL completa
   * @returns {string} cache key estable
   */
  getCacheKey(url) {
    const key = this.extractKeyFromUrl(url);
    if (key) {
      return `r2-object:${this.config.bucketName}/${key}`;
    }

    return this.getBaseUrl(url);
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
   * Sube una imagen a Cloudflare R2
   * @param {Buffer|File} file - Archivo a subir
   * @param {string} folder - Carpeta destino ('tiendas', 'productos', etc.)
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Información del archivo subido
   */
  async uploadImage(file, folder = 'uploads', options = {}) {
    try {
      // Obtener buffer del archivo
      let fileBuffer;
      if (Buffer.isBuffer(file)) {
        fileBuffer = file;
      } else if (file && Buffer.isBuffer(file.buffer)) {
        fileBuffer = file.buffer;
      } else if (file && file.data && Buffer.isBuffer(file.data)) {
        fileBuffer = file.data;
      } else {
        throw new Error('No se pudo extraer buffer del archivo');
      }

      if (!Buffer.isBuffer(fileBuffer)) {
        throw new Error('El archivo no es un Buffer válido');
      }

      const fileName = options.fileName || file.originalname || file.name || 'image';
      const mimeType = options.mimeType || file.mimetype || file.type || 'image/jpeg';

      // Validar tamaño (10MB máximo)
      const maxFileSize = 10 * 1024 * 1024;
      if (fileBuffer.length > maxFileSize) {
        throw new Error(`Archivo muy grande. Máximo: ${maxFileSize / 1024 / 1024}MB`);
      }

      // Generar nombre único para el archivo
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = this._getExtensionFromMime(mimeType);
      
      // Determinar carpeta en el bucket (por defecto 'uploads')
      const folderPrefix = this._getFolderPrefix(folder);
      const key = `${folderPrefix}/${uniqueSuffix}${ext}`;

      // Subir a R2
      const command = new PutObjectCommand({
        Bucket: this.config.bucketName,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
        Metadata: {
          originalName: fileName,
          uploadedAt: new Date().toISOString(),
          ...options.metadata
        }
      });

      await this.s3Client.send(command);

      // Construir URL pública
      const publicUrl = this.buildPublicUrl(key);

      return {
        success: true,
        url: publicUrl,
        key: key,
        fileName: fileName,
        size: fileBuffer.length,
        mimeType: mimeType
      };

    } catch (error) {
      console.error('[R2 ADAPTER] Error en uploadImage:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Sube una imagen con variantes (thumb, medium, large)
   * Integrado con image-processor.js para generar variantes optimizadas
   * @param {Buffer|File} file - Archivo a subir
   * @param {string} folder - Carpeta destino
   * @param {Object} options - Opciones (fileName, mimeType, tipoImagen, etc.)
   * @returns {Promise<Object>} Información de todas las variantes
   */
  async uploadImageWithVariants(file, folder = 'uploads', options = {}) {
    try {
      // Obtener buffer del archivo
      let fileBuffer;
      if (Buffer.isBuffer(file)) {
        fileBuffer = file;
      } else if (file && Buffer.isBuffer(file.buffer)) {
        fileBuffer = file.buffer;
      } else if (file && file.data && Buffer.isBuffer(file.data)) {
        fileBuffer = file.data;
      } else {
        throw new Error('No se pudo extraer buffer del archivo');
      }

      if (!Buffer.isBuffer(fileBuffer)) {
        throw new Error('El archivo no es un Buffer válido');
      }

      const fileName = options.fileName || file.originalname || file.name || 'image';
      const mimeType = options.mimeType || file.mimetype || file.type || 'image/jpeg';
      const tipoImagen = options.tipoImagen || 'principal';

      // Validar tamaño (10MB máximo)
      const maxFileSize = 10 * 1024 * 1024;
      if (fileBuffer.length > maxFileSize) {
        throw new Error(`Archivo muy grande. Máximo: ${maxFileSize / 1024 / 1024}MB`);
      }

      // Generar nombre base único
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = this._getExtensionFromMime(mimeType);
      const folderPrefix = this._getFolderPrefix(folder);
      const originalKey = `${folderPrefix}/${uniqueSuffix}${ext}`;

      console.log('[R2 ADAPTER] Procesando imagen con variantes:', {
        fileName,
        tipoImagen,
        originalSize: fileBuffer.length,
        originalKey
      });

      // Generar variantes usando image-processor
      let processingResult;
      try {
        processingResult = await generateVariants(fileBuffer, {
          mimetype: mimeType,
          tipoImagen: tipoImagen,
          originalKey: originalKey
        });
      } catch (procError) {
        console.warn('[R2 ADAPTER] Error procesando variantes, usando fallback:', procError.message);
        // Fallback: Subir solo imagen original sin procesar
        const originalResult = await this.uploadImage(file, folder, options);
        if (originalResult.success) {
          return {
            ...originalResult,
            processed: false,
            reason: procError.message,
            variants: null
          };
        }
        return originalResult;
      }

      // Si no se procesó (ej: GIF principal en plazoletas)
      if (!processingResult.processed) {
        console.log('[R2 ADAPTER] Imagen no requiere procesamiento:', processingResult.reason);
        // Subir original sin variantes
        const originalResult = await this.uploadImage(file, folder, options);
        if (originalResult.success) {
          return {
            ...originalResult,
            processed: false,
            reason: processingResult.reason,
            variants: null
          };
        }
        return originalResult;
      }

      // Subir todas las variantes a R2 en paralelo
      console.log('[R2 ADAPTER] Subiendo variantes a R2...');
      const uploadedVariants = {};
      const uploadPromises = [];

      for (const [variantName, variantData] of Object.entries(processingResult.variants)) {
        const uploadPromise = (async () => {
          try {
            const command = new PutObjectCommand({
              Bucket: this.config.bucketName,
              Key: variantData.key,
              Body: variantData.buffer,
              ContentType: mimeType,
              Metadata: {
                originalName: fileName,
                variant: variantName,
                width: variantData.width,
                height: variantData.height,
                uploadedAt: new Date().toISOString(),
                ...options.metadata
              }
            });

            await this.s3Client.send(command);

            const url = this.buildPublicUrl(variantData.key);
            uploadedVariants[variantName] = {
              url: url,
              key: variantData.key,
              size: variantData.size,
              width: variantData.width,
              height: variantData.height
            };

            console.log(`[R2 ADAPTER] ✓ Variante ${variantName} subida:`, variantData.key);
          } catch (error) {
            console.error(`[R2 ADAPTER] Error subiendo variante ${variantName}:`, error.message);
            throw error;
          }
        })();

        uploadPromises.push(uploadPromise);
      }

      // Esperar a que suban todas las variantes
      await Promise.all(uploadPromises);

      // Calcular estadísticas de compresión
      const totalOriginalSize = fileBuffer.length;
      const totalProcessedSize = Object.values(processingResult.variants).reduce((sum, v) => sum + v.size, 0);
      const compressionRatio = ((1 - totalProcessedSize / totalOriginalSize) * 100).toFixed(1);

      console.log(`[R2 ADAPTER] ✅ Variantes completas - Compresión: ${compressionRatio}%`);

      // Retornar respuesta completa
      return {
        success: true,
        processed: true,
        fileName: fileName,
        mimeType: mimeType,
        folder: folder,
        tipoImagen: tipoImagen,

        // URL principal (de la variante 'large' o la primera disponible)
        url: uploadedVariants.large?.url || uploadedVariants.medium?.url || uploadedVariants.thumb?.url,
        key: uploadedVariants.large?.key || uploadedVariants.medium?.key || uploadedVariants.thumb?.key,

        // URLs de variantes individuales
        variants: {
          thumb: uploadedVariants.thumb || null,
          medium: uploadedVariants.medium || null,
          large: uploadedVariants.large || null
        },

        // Estadísticas
        stats: {
          originalSize: totalOriginalSize,
          processedSize: totalProcessedSize,
          compressionRatio: compressionRatio,
          variantsCount: Object.keys(uploadedVariants).length
        }
      };

    } catch (error) {
      console.error('[R2 ADAPTER] Error en uploadImageWithVariants:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Elimina una imagen de R2 by key
   * @param {string} key - Key del archivo en R2
   * @returns {Promise<Object>} Resultado de la operación
   */
  async deleteImage(key) {
    try {
      if (!key) {
        throw new Error('Key no proporcionado');
      }

      const command = new DeleteObjectCommand({
        Bucket: this.config.bucketName,
        Key: key
      });

      await this.s3Client.send(command);

      return {
        success: true,
        message: 'Imagen eliminada correctamente'
      };

    } catch (error) {
      console.error('[R2 ADAPTER] Error eliminando imagen:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Elimina una imagen using su URL completa
   * @param {string} url - URL completa de la imagen
   * @returns {Promise<Object>} Resultado de la operación
   */
  async deleteImageByUrl(url) {
    try {
      const key = this.extractKeyFromUrl(url);
      if (!key) {
        throw new Error('No se pudo extraer el key de la URL');
      }

      return await this.deleteImage(key);

    } catch (error) {
      console.error('[R2 ADAPTER] Error eliminando por URL:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Lista todas las imágenes de una carpeta
   * @param {string} folder - Carpeta a listar
   * @returns {Promise<Object>} Lista de imágenes
   */
  async listImages(folder = 'uploads') {
    try {
      const prefix = this._getFolderPrefix(folder);

      const command = new ListObjectsV2Command({
        Bucket: this.config.bucketName,
        Prefix: prefix
      });

      const response = await this.s3Client.send(command);

      const images = (response.Contents || []).map(item => ({
        key: item.Key,
        url: this.buildPublicUrl(item.Key),
        size: item.Size,
        lastModified: item.LastModified
      }));

      return {
        success: true,
        images,
        count: images.length
      };

    } catch (error) {
      console.error('[R2 ADAPTER] Error listando imágenes:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Obtiene extensión basada en MIME type
   * @private
   */
  _getExtensionFromMime(mimeType) {
    const mimeMap = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
      'image/svg+xml': '.svg'
    };
    return mimeMap[mimeType] || '.bin';
  }

  /**
   * Obtiene el prefijo de carpeta para un tipo de contenido
   * @private
   */
  _getFolderPrefix(folder) {
    const folderMap = {
      'tiendas': 'tiendas',
      'productos': 'productos',
      'plazoletas': 'plazoletas',
      'reviews': 'reviews',
      'organizaciones': 'organizaciones',
      'uploads': 'uploads'
    };
    return folderMap[folder] || 'uploads';
  }

  getInfo() {
    return {
      provider: 'cloudflare-r2',
      name: 'Cloudflare R2',
      endpoint: this.endpoint,
      bucket: this.config.bucketName,
      region: this.config.region || 'auto',
      publicDomain: this.config.publicDomain || null,
      maxRetries: this.maxRetries,
      timeoutMs: this.timeoutMs,
    };
  }
}

export default CloudflareR2Adapter;
