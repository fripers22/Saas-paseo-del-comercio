/**
 * =========================================
 * PROCESADOR DE IMÁGENES
 * =========================================
 * 
 * Módulo para procesamiento y optimización de imágenes con Sharp.
 * Genera variantes comprimidas manteniendo formato original.
 * 
 * @module backend/contabo_images/image-processor
 * @author Comercio en Santander
 * @created 2026-02-08
 */

import sharp from 'sharp';
import {
  VARIANT_SIZES,
  shouldSkipProcessing,
  getFormatConfig,
  validateImageConfig,
  buildVariantKey
} from './image-config.js';

// =========================================
// PROCESAMIENTO DE VARIANTES
// =========================================

/**
 * Genera variantes comprimidas de una imagen
 * @param {Buffer} buffer - Buffer de la imagen original
 * @param {Object} options - Opciones de procesamiento
 * @param {string} options.mimetype - Tipo MIME original
 * @param {string} options.tipoImagen - Tipo de imagen (principal, producto, etc.)
 * @param {string} options.originalKey - Key del archivo en S3
 * @returns {Promise<Object>} Objeto con variantes procesadas
 */
export async function generateVariants(buffer, options = {}) {
  const { mimetype, tipoImagen, originalKey } = options;

  // 1. Validar configuración
  const validation = validateImageConfig({ buffer, mimetype, tipoImagen });
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // 2. Si debe saltearse, retornar original sin procesar
  if (shouldSkipProcessing(tipoImagen)) {
    return {
      processed: false,
      reason: `Tipo "${tipoImagen}" no se procesa (mantiene formato original)`,
      original: {
        buffer,
        mimetype,
        size: buffer.length
      },
      variants: null
    };
  }

  // 3. Obtener configuración del formato
  const formatConfig = getFormatConfig(mimetype);
  if (!formatConfig) {
    throw new Error(`Formato no soportado: ${mimetype}`);
  }

  // 4. Generar variantes
  const variants = {};
  const format = mimetype.split('/')[1]; // 'jpeg', 'png', etc.

  try {
    // Generar cada variante en paralelo
    const variantPromises = Object.entries(VARIANT_SIZES).map(async ([name, config]) => {
      try {
        const processed = await processVariant(buffer, {
          ...config,
          format,
          quality: config.quality
        });

        return {
          name,
          buffer: processed.buffer,
          key: buildVariantKey(originalKey, name),
          size: processed.buffer.length,
          width: processed.info.width,
          height: processed.info.height,
          format: processed.info.format
        };
      } catch (error) {
        console.error(`⚠️ Error generando variante ${name}:`, error.message);
        return null; // Continuar con otras variantes
      }
    });

    const results = await Promise.all(variantPromises);
    
    // Filtrar variantes exitosas
    results.forEach(result => {
      if (result) {
        variants[result.name] = result;
      }
    });

    // Si no se pudo generar ninguna variante, usar original
    if (Object.keys(variants).length === 0) {
      return {
        processed: false,
        reason: 'No se pudo generar ninguna variante, usando original',
        original: {
          buffer,
          mimetype,
          size: buffer.length
        },
        variants: null
      };
    }

    return {
      processed: true,
      original: {
        buffer,
        mimetype,
        size: buffer.length
      },
      variants
    };

  } catch (error) {
    console.error('❌ Error en procesamiento de variantes:', error);
    
    // Fallback: retornar original sin procesar
    return {
      processed: false,
      reason: `Error en procesamiento: ${error.message}`,
      original: {
        buffer,
        mimetype,
        size: buffer.length
      },
      variants: null,
      error: error.message
    };
  }
}

/**
 * Procesa una variante individual
 * @param {Buffer} buffer - Buffer original
 * @param {Object} config - Configuración de variante
 * @returns {Promise<Object>} Buffer procesado con información
 * @private
 */
async function processVariant(buffer, config) {
  const { width, height, fit, quality, format } = config;

  let pipeline = sharp(buffer)
    .resize(width, height, {
      fit: fit || 'inside',
      withoutEnlargement: true, // No aumentar tamaño si es más pequeña
      position: 'center'
    });

  // Aplicar compresión según formato
  switch (format) {
    case 'jpeg':
    case 'jpg':
      pipeline = pipeline.jpeg({ quality, progressive: true, mozjpeg: true });
      break;
    
    case 'png':
      pipeline = pipeline.png({ 
        quality, 
        compressionLevel: 9, 
        adaptiveFiltering: true 
      });
      break;
    
    case 'webp':
      pipeline = pipeline.webp({ quality, effort: 6 });
      break;
    
    case 'avif':
      pipeline = pipeline.avif({ quality, effort: 4 });
      break;
    
    case 'gif':
      // GIF: Sharp convierte a PNG estático (primera frame)
      // Para mantener animación, no procesar
      pipeline = pipeline.png({ quality, compressionLevel: 9 });
      break;
    
    default:
      // Por defecto, mantener formato original
      pipeline = pipeline.toFormat(format, { quality });
  }

  // Generar buffer y obtener info
  const processedBuffer = await pipeline.toBuffer({ resolveWithObject: true });
  
  return {
    buffer: processedBuffer.data,
    info: processedBuffer.info
  };
}

// =========================================
// UTILIDADES DE ANÁLISIS
// =========================================

/**
 * Obtiene metadata de una imagen sin procesarla
 * @param {Buffer} buffer - Buffer de la imagen
 * @returns {Promise<Object>} Metadata de la imagen
 */
export async function getImageMetadata(buffer) {
  try {
    const metadata = await sharp(buffer).metadata();
    
    return {
      format: metadata.format,
      width: metadata.width,
      height: metadata.height,
      space: metadata.space,
      channels: metadata.channels,
      depth: metadata.depth,
      density: metadata.density,
      hasAlpha: metadata.hasAlpha,
      orientation: metadata.orientation,
      isAnimated: metadata.pages && metadata.pages > 1, // GIF animado
      size: buffer.length
    };
  } catch (error) {
    console.error('❌ Error obteniendo metadata:', error);
    return null;
  }
}

/**
 * Verifica si una imagen es GIF animado
 * @param {Buffer} buffer - Buffer de la imagen
 * @returns {Promise<boolean>} true si es GIF animado
 */
export async function isAnimatedGif(buffer) {
  try {
    const metadata = await sharp(buffer).metadata();
    return metadata.format === 'gif' && metadata.pages && metadata.pages > 1;
  } catch (error) {
    return false;
  }
}

/**
 * Calcula el ratio de compresión logrado
 * @param {number} originalSize - Tamaño original en bytes
 * @param {number} processedSize - Tamaño procesado en bytes
 * @returns {number} Porcentaje de reducción
 */
export function calculateCompressionRatio(originalSize, processedSize) {
  if (!originalSize || !processedSize) return 0;
  
  const reduction = ((originalSize - processedSize) / originalSize) * 100;
  return Math.max(0, Math.round(reduction));
}

// =========================================
// VALIDACIÓN DE SHARP
// =========================================

/**
 * Verifica que Sharp esté disponible y funcionando
 * @returns {Promise<Object>} { available: boolean, version?: string, error?: string }
 */
export async function checkSharpAvailability() {
  try {
    // Crear imagen de prueba 1x1
    const testBuffer = await sharp({
      create: {
        width: 1,
        height: 1,
        channels: 3,
        background: { r: 255, g: 255, b: 255 }
      }
    })
    .png()
    .toBuffer();

    return {
      available: true,
      version: sharp.versions.sharp,
      libvipsVersion: sharp.versions.vips
    };
  } catch (error) {
    return {
      available: false,
      error: error.message
    };
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  generateVariants,
  getImageMetadata,
  isAnimatedGif,
  calculateCompressionRatio,
  checkSharpAvailability
};
