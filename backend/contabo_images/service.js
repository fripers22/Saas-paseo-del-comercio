/**
 * =========================================
 * SERVICIO: GESTIÓN DE IMÁGENES S3
 * =========================================
 * 
 * Servicio para subir, eliminar y gestionar imágenes en Contabo S3
 * 
 * @module backend/image_storage/service
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { 
  PutObjectCommand, 
  DeleteObjectCommand, 
  GetObjectCommand,
  ListObjectsV2Command 
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, bucketConfig, buildPublicUrl } from './config.js';
import crypto from 'crypto';
import path from 'path';
import imageProcessor from './image-processor.js';
import { shouldSkipProcessing, buildVariantKey, getSizeLimit, SIZE_LIMITS, validateImageConfig } from './image-config.js';

// =========================================
// CLASE DE SERVICIO
// =========================================

class ImageStorageService {
  
  /**
   * Sube una imagen a Contabo S3
   * @param {Buffer|File} file - Archivo a subir
   * @param {string} folder - Carpeta destino ('tiendas', 'productos', etc.)
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Información del archivo subido
   */
  async uploadImage(file, folder = 'uploads', options = {}) {
    try {
      console.log('📤 [uploadImage] Iniciando...', {
        hasFile: !!file,
        isBuffer: Buffer.isBuffer(file),
        hasBufferProp: !!(file && file.buffer),
        folder,
        options: Object.keys(options)
      });
      
      // Validar carpeta
      if (!bucketConfig.folders[folder]) {
        console.warn(`Carpeta '${folder}' no está configurada, usando 'uploads'`);
        folder = 'uploads';
      }

      // Obtener datos del archivo
      // El parámetro 'file' puede ser un Buffer directo o un objeto con .buffer
      let fileBuffer;
      if (Buffer.isBuffer(file)) {
        fileBuffer = file;
        console.log('📤 [uploadImage] Recibido como Buffer directo');
      } else if (file && Buffer.isBuffer(file.buffer)) {
        fileBuffer = file.buffer;
        console.log('📤 [uploadImage] Extraído de file.buffer');
      } else if (file && file.data && Buffer.isBuffer(file.data)) {
        fileBuffer = file.data;
        console.log('📤 [uploadImage] Extraído de file.data');
      } else {
        console.error('❌ [uploadImage] No se pudo extraer buffer:', {
          isBuffer: Buffer.isBuffer(file),
          hasBuffer: !!(file && file.buffer),
          hasData: !!(file && file.data)
        });
        fileBuffer = file;
      }
      
      const fileName = options.fileName || file.originalname || file.name || 'image';
      const mimeType = options.mimeType || file.mimetype || file.type || 'image/jpeg';

      console.log('📤 [uploadImage] Buffer final:', {
        bufferLength: fileBuffer?.length,
        isBuffer: Buffer.isBuffer(fileBuffer),
        fileName,
        mimeType
      });

      // Validar que fileBuffer es realmente un buffer
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        throw new Error('El archivo no es un Buffer válido');
      }

      // Validar tipo de archivo
      if (!bucketConfig.allowedMimeTypes.includes(mimeType)) {
        throw new Error(`Tipo de archivo no permitido: ${mimeType}`);
      }

      // Validar tamaño
      if (fileBuffer.length > bucketConfig.maxFileSize) {
        throw new Error(`Archivo muy grande. Máximo: ${bucketConfig.maxFileSize / 1024 / 1024}MB`);
      }

      // Generar nombre único
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const extension = path.extname(fileName) || this._getExtensionFromMime(mimeType);
      const key = `${bucketConfig.folders[folder]}/${uniqueSuffix}${extension}`;

      console.log('📤 [uploadImage] Subiendo a S3:', { key, size: fileBuffer.length });

      // Subir a S3
      const command = new PutObjectCommand({
        Bucket: bucketConfig.name,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
        ACL: 'public-read', // ✅ Habilitar acceso público a las imágenes
        Metadata: {
          originalName: fileName,
          uploadedAt: new Date().toISOString(),
          ...options.metadata
        }
      });

      await s3Client.send(command);

      // Construir URL pública usando el formato de Contabo
      const publicUrl = buildPublicUrl(key);

      console.log('✅ [uploadImage] Subida exitosa:', publicUrl);

      return {
        success: true,
        url: publicUrl,
        key: key,
        fileName: fileName,
        size: fileBuffer.length,
        mimeType: mimeType
      };

    } catch (error) {
      console.error('❌ [uploadImage] Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Elimina una imagen de S3
   * @param {string} key - Key del archivo en S3
   * @returns {Promise<Object>} Resultado de la operación
   */
  async deleteImage(key) {
    try {
      const command = new DeleteObjectCommand({
        Bucket: bucketConfig.name,
        Key: key
      });

      await s3Client.send(command);

      return {
        success: true,
        message: 'Imagen eliminada correctamente'
      };

    } catch (error) {
      console.error('Error al eliminar imagen:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Elimina una imagen usando su URL completa
   * @param {string} url - URL completa de la imagen
   * @returns {Promise<Object>} Resultado de la operación
   */
  async deleteImageByUrl(url) {
    try {
      const key = this._extractKeyFromUrl(url);
      if (!key) {
        throw new Error('No se pudo extraer el key de la URL');
      }

      return await this.deleteImage(key);

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Lista todas las imágenes de una carpeta
   * @param {string} folder - Carpeta a listar
   * @returns {Promise<Array>} Lista de imágenes
   */
  async listImages(folder) {
    try {
      const prefix = bucketConfig.folders[folder];
      if (!prefix) {
        throw new Error(`Carpeta inválida: ${folder}`);
      }

      const command = new ListObjectsV2Command({
        Bucket: bucketConfig.name,
        Prefix: prefix
      });

      const response = await s3Client.send(command);

      const images = (response.Contents || []).map(item => ({
        key: item.Key,
        url: buildPublicUrl(item.Key),
        size: item.Size,
        lastModified: item.LastModified
      }));

      return {
        success: true,
        images,
        count: images.length
      };

    } catch (error) {
      console.error('Error al listar imágenes:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Sube múltiples imágenes
   * @param {Array} files - Array de archivos
   * @param {string} folder - Carpeta destino
   * @returns {Promise<Array>} Resultados de cada subida
   */
  async uploadMultipleImages(files, folder = 'uploads') {
    const results = [];

    for (const file of files) {
      const result = await this.uploadImage(file, folder);
      results.push(result);
    }

    return results;
  }

  /**
   * Reemplaza una imagen existente
   * @param {string} oldUrl - URL de la imagen a reemplazar
   * @param {Buffer|File} newFile - Nuevo archivo
   * @param {string} folder - Carpeta destino
   * @returns {Promise<Object>} Resultado de la operación
   */
  async replaceImage(oldUrl, newFile, folder = 'uploads') {
    try {
      // Subir nueva imagen
      const uploadResult = await this.uploadImage(newFile, folder);
      
      if (!uploadResult.success) {
        return uploadResult;
      }

      // Eliminar imagen anterior
      await this.deleteImageByUrl(oldUrl);

      return uploadResult;

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Genera una URL firmada temporal para una imagen (para buckets privados)
   * @param {string} key - Key del archivo en S3
   * @param {number} expiresIn - Tiempo de expiración en segundos (default: 3600 = 1 hora)
   * @returns {Promise<Object>} URL firmada temporal
   */
  async getSignedImageUrl(key, expiresIn = 3600) {
    try {
      const command = new GetObjectCommand({
        Bucket: bucketConfig.name,
        Key: key
      });

      const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });

      return {
        success: true,
        url: signedUrl,
        key: key,
        expiresIn: expiresIn,
        expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString()
      };

    } catch (error) {
      console.error('Error al generar signed URL:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Genera una signed URL desde una URL completa de Contabo
   * @param {string} url - URL completa de la imagen
   * @param {number} expiresIn - Tiempo de expiración en segundos
   * @returns {Promise<Object>} URL firmada temporal
   */
  async getSignedImageUrlFromUrl(url, expiresIn = 3600) {
    try {
      const key = this._extractKeyFromUrl(url);
      if (!key) {
        throw new Error('No se pudo extraer el key de la URL');
      }

      return await this.getSignedImageUrl(key, expiresIn);

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Sube una imagen generando variantes optimizadas
   * 
   * NUEVO (FASE 2): Método que procesa imágenes y genera variantes (thumb, medium, large)
   * 
  * PROTECCIÓN DE GIFs ANIMADOS:
  * - Solo aplica a folder 'plazoletas' con tipo_imagen 'principal'
  * - Mantiene GIF animado sin compresión ni variantes
   * 
   * @param {Buffer|File} file - Archivo a subir
   * @param {string} folder - Carpeta destino ('tiendas', 'productos', 'plazoletas', 'organizaciones')
   * @param {Object} options - Opciones adicionales
   * @param {string} options.tipoImagen - Tipo de imagen (principal, producto, logo, etc.)
   * @param {string} options.fileName - Nombre del archivo
   * @param {string} options.mimeType - Tipo MIME
   * @returns {Promise<Object>} URLs de original y variantes
   */
  async uploadImageWithVariants(file, folder = 'uploads', options = {}) {
    try {
      const { tipoImagen, fileName, mimeType } = options;

      console.log('🖼️ [uploadImageWithVariants] Iniciando...', {
        hasFile: !!file,
        isBuffer: Buffer.isBuffer(file),
        hasBufferProp: !!(file && file.buffer),
        folder,
        tipoImagen,
        fileName,
        mimeType
      });

      const fileMimeType = mimeType || file.mimetype || file.type || 'image/jpeg';
      const originalFileName = fileName || file.originalname || file.name || 'image';

      // 1. Si es GIF principal en plazoletas, usar método original (NO procesar)
      if (folder === 'plazoletas' && shouldSkipProcessing(tipoImagen, fileMimeType)) {
        console.log(`⏭️ Tipo "${tipoImagen}" en plazoletas no se procesa (GIF principal protegido)`);
        const result = await this.uploadImage(file, folder, options);
        
        if (result.success) {
          return {
            ...result,
            processed: false,
            reason: `Tipo "${tipoImagen}" en plazoletas no requiere procesamiento (GIF principal)`,
            variants: null
          };
        }
        return result;
      }

      // 2. Obtener buffer del archivo
      // El parámetro 'file' puede ser:
      // - Un Buffer directamente
      // - Un objeto con propiedad .buffer
      // - Un objeto File con .buffer
      let fileBuffer;
      if (Buffer.isBuffer(file)) {
        // Es un Buffer directamente
        fileBuffer = file;
        console.log('🖼️ [uploadImageWithVariants] Recibido como Buffer directo');
      } else if (file && Buffer.isBuffer(file.buffer)) {
        // Es un objeto con propiedad .buffer
        fileBuffer = file.buffer;
        console.log('🖼️ [uploadImageWithVariants] Extraído de file.buffer');
      } else if (file && file.data && Buffer.isBuffer(file.data)) {
        // Algunos sistemas usan .data
        fileBuffer = file.data;
        console.log('🖼️ [uploadImageWithVariants] Extraído de file.data');
      } else {
        console.error('❌ [uploadImageWithVariants] No se pudo extraer buffer válido:', {
          isBuffer: Buffer.isBuffer(file),
          hasBufferProp: !!(file && file.buffer),
          hasDataProp: !!(file && file.data),
          type: typeof file
        });
        fileBuffer = file; // Intento fallback
      }
      
      console.log('🖼️ [uploadImageWithVariants] Buffer final:', {
        bufferLength: fileBuffer?.length,
        isBuffer: Buffer.isBuffer(fileBuffer),
        fileMimeType,
        originalFileName
      });

      // Validar que el buffer es válido ANTES de procesar
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        console.error('❌ [uploadImageWithVariants] Buffer inválido, usando fallback');
        return await this.uploadImage(file, folder, options);
      }

      // 3. Validar tamaño original (antes de procesar) - usar límite específico por tipo
      const sizeLimit = getSizeLimit(tipoImagen);
      if (fileBuffer.length > sizeLimit) {
        const limitMB = (sizeLimit / 1024 / 1024).toFixed(1);
        const sizeMB = (fileBuffer.length / 1024 / 1024).toFixed(2);
        throw new Error(`Archivo demasiado grande: ${sizeMB}MB (máximo ${limitMB}MB para tipo "${tipoImagen}")`);
      }
      
      // 3.1 Validar configuración de imagen completa
      const validation = validateImageConfig({ buffer: fileBuffer, mimetype: fileMimeType, tipoImagen });
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      // 4. Generar nombre base único (sin extensión aún)
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const extension = path.extname(originalFileName) || this._getExtensionFromMime(fileMimeType);
      const baseKey = `${bucketConfig.folders[folder] || 'uploads'}/${uniqueSuffix}`;
      const originalKey = `${baseKey}${extension}`;

      // 5. Generar variantes con el procesador
      console.log(`🔄 Procesando imagen: ${originalFileName} (${(fileBuffer.length / 1024).toFixed(2)} KB)`);
      
      // NO pasar tipoImagen al procesador - la protección ya se verificó arriba
      // Esto fuerza el procesamiento de TODAS las imágenes que llegaron aquí
      const processingResult = await imageProcessor.generateVariants(fileBuffer, {
        mimetype: fileMimeType,
        originalKey: originalKey
      });

      // 6. Si no se procesó (error o formato no soportado), subir original
      if (!processingResult.processed) {
        console.warn(`⚠️ No se procesaron variantes: ${processingResult.reason}`);
        const result = await this.uploadImage(file, folder, options);
        
        if (result.success) {
          return {
            ...result,
            processed: false,
            reason: processingResult.reason,
            variants: null
          };
        }
        return result;
      }

      // 7. Subir variantes procesadas a S3
      const uploadedVariants = {};
      const uploadPromises = [];

      for (const [variantName, variantData] of Object.entries(processingResult.variants)) {
        const uploadPromise = this._uploadBuffer(
          variantData.buffer,
          variantData.key,
          fileMimeType,
          {
            originalName: originalFileName,
            variant: variantName,
            width: variantData.width,
            height: variantData.height,
            originalSize: fileBuffer.length,
            processedSize: variantData.size,
            ...options.metadata
          }
        ).then(url => {
          uploadedVariants[variantName] = {
            url,
            key: variantData.key,
            size: variantData.size,
            width: variantData.width,
            height: variantData.height
          };
        });

        uploadPromises.push(uploadPromise);
      }

      // Esperar a que suban todas las variantes
      await Promise.all(uploadPromises);

      // 8. Calcular estadísticas de compresión
      const totalOriginalSize = fileBuffer.length;
      const totalProcessedSize = Object.values(processingResult.variants)
        .reduce((sum, v) => sum + v.size, 0);
      const compressionRatio = imageProcessor.calculateCompressionRatio(
        totalOriginalSize, 
        totalProcessedSize
      );

      console.log(`✅ Variantes subidas: ${Object.keys(uploadedVariants).length}`);
      console.log(`📊 Compresión: ${compressionRatio}% (${(totalOriginalSize / 1024).toFixed(2)} KB → ${(totalProcessedSize / 1024).toFixed(2)} KB)`);

      // 9. Retornar URLs de todas las variantes
      return {
        success: true,
        processed: true,
        fileName: originalFileName,
        mimeType: fileMimeType,
        folder: folder,
        tipoImagen: tipoImagen,
        
        // URL original (la variante "large" o primera disponible)
        url: uploadedVariants.large?.url || uploadedVariants.medium?.url || uploadedVariants.thumb?.url,
        key: uploadedVariants.large?.key || uploadedVariants.medium?.key || uploadedVariants.thumb?.key,
        
        // URLs de variantes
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
      console.error('❌ Error en uploadImageWithVariants:', error);
      return {
        success: false,
        processed: false,
        error: error.message
      };
    }
  }

  // =========================================
  // MÉTODOS PRIVADOS
  // =========================================

  /**
   * Extrae el key de una URL completa de Contabo
   * @private
   */
  _extractKeyFromUrl(url) {
    try {
      // Formato path-style: https://usc1.contabostorage.com/bucket/folder/key
      // Necesitamos extraer todo después del bucket name
      const bucketPath = `${bucketConfig.baseUrl}/${bucketConfig.name}/`;
      if (url.startsWith(bucketPath)) {
        return url.replace(bucketPath, '');
      }
      
      // Si no coincide, intentar con el formato antiguo (para compatibilidad)
      const parts = url.split(`${bucketConfig.name}/`);
      return parts[1] || null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Obtiene la extensión del archivo según el MIME type
   * @private
   */
  _getExtensionFromMime(mimeType) {
    const mimeMap = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/avif': '.avif',
      'image/gif': '.gif'
    };
    return mimeMap[mimeType] || '.jpg';
  }

  /**
   * Sube un buffer directamente a S3 (usado por uploadImageWithVariants)
   * @private
   */
  async _uploadBuffer(buffer, key, mimeType, metadata = {}) {
    const command = new PutObjectCommand({
      Bucket: bucketConfig.name,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
      ACL: 'public-read', // ✅ Habilitar acceso público para variantes
      Metadata: {
        uploadedAt: new Date().toISOString(),
        ...metadata
      }
    });

    await s3Client.send(command);
    return buildPublicUrl(key);
  }
}

// =========================================
// EXPORTAR INSTANCIA SINGLETON
// =========================================

const imageStorageService = new ImageStorageService();
export default imageStorageService;

// Exportar también la clase para testing
export { ImageStorageService };
