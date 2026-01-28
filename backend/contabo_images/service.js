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
      // Validar carpeta
      if (!bucketConfig.folders[folder]) {
        console.warn(`Carpeta '${folder}' no está configurada, usando 'uploads'`);
        folder = 'uploads';
      }

      // Obtener datos del archivo
      const fileBuffer = file.buffer || file;
      const fileName = options.fileName || file.originalname || file.name || 'image';
      const mimeType = options.mimeType || file.mimetype || file.type || 'image/jpeg';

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

      // Subir a S3
      const command = new PutObjectCommand({
        Bucket: bucketConfig.name,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
        // ACL: 'public-read', // Comentado: Contabo requiere configuración de bucket público
        Metadata: {
          originalName: fileName,
          uploadedAt: new Date().toISOString(),
          ...options.metadata
        }
      });

      await s3Client.send(command);

      // Construir URL pública usando el formato de Contabo
      const publicUrl = buildPublicUrl(key);

      return {
        success: true,
        url: publicUrl,
        key: key,
        fileName: fileName,
        size: fileBuffer.length,
        mimeType: mimeType
      };

    } catch (error) {
      console.error('Error al subir imagen:', error);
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

  // =========================================
  // MÉTODOS PRIVADOS
  // =========================================

  /**
   * Extrae el key de una URL completa de Contabo
   * @private
   */
  _extractKeyFromUrl(url) {
    try {
      // Formato: https://usc1.contabostorage.com/TENANT:BUCKET/FOLDER/key
      const parts = url.split(`/${bucketConfig.folderName}/`);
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
}

// =========================================
// EXPORTAR INSTANCIA SINGLETON
// =========================================

const imageStorageService = new ImageStorageService();
export default imageStorageService;

// Exportar también la clase para testing
export { ImageStorageService };
