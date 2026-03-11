/**
 * =========================================
 * PROCESADOR DE IMÁGENES
 * =========================================
 */

import sharp from 'sharp';
import {
  VARIANT_SIZES,
  shouldSkipProcessing,
  getFormatConfig,
  validateImageConfig,
  buildVariantKey
} from './image-config.js';

export async function generateVariants(buffer, options = {}) {
  const { mimetype, tipoImagen, originalKey } = options;

  const validation = validateImageConfig({ buffer, mimetype, tipoImagen });
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  if (shouldSkipProcessing(tipoImagen, mimetype)) {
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

  const formatConfig = getFormatConfig(mimetype);
  if (!formatConfig) {
    throw new Error(`Formato no soportado: ${mimetype}`);
  }

  const variants = {};
  const format = mimetype.split('/')[1];

  try {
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
        return null;
      }
    });

    const results = await Promise.all(variantPromises);

    results.forEach(result => {
      if (result) {
        variants[result.name] = result;
      }
    });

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

async function processVariant(buffer, config) {
  const { width, height, fit, quality, format } = config;

  let pipeline = sharp(buffer)
    .resize(width, height, {
      fit: fit || 'inside',
      withoutEnlargement: true,
      position: 'center'
    });

  switch (format) {
    case 'jpeg':
    case 'jpg':
      pipeline = pipeline.jpeg({ quality, progressive: true, mozjpeg: true });
      break;
    case 'png':
      pipeline = pipeline.png({ quality, compressionLevel: 9, adaptiveFiltering: true });
      break;
    case 'webp':
      pipeline = pipeline.webp({ quality, effort: 6 });
      break;
    case 'avif':
      pipeline = pipeline.avif({ quality, effort: 4 });
      break;
    case 'gif':
      pipeline = pipeline.png({ quality, compressionLevel: 9 });
      break;
    default:
      pipeline = pipeline.toFormat(format, { quality });
  }

  const processedBuffer = await pipeline.toBuffer({ resolveWithObject: true });

  return {
    buffer: processedBuffer.data,
    info: processedBuffer.info
  };
}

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
      isAnimated: metadata.pages && metadata.pages > 1,
      size: buffer.length
    };
  } catch (error) {
    console.error('❌ Error obteniendo metadata:', error);
    return null;
  }
}

export async function isAnimatedGif(buffer) {
  try {
    const metadata = await sharp(buffer).metadata();
    return metadata.format === 'gif' && metadata.pages && metadata.pages > 1;
  } catch {
    return false;
  }
}

export function calculateCompressionRatio(originalSize, processedSize) {
  if (!originalSize || !processedSize) return 0;

  const reduction = ((originalSize - processedSize) / originalSize) * 100;
  return Math.max(0, Math.round(reduction * 100) / 100);
}

export function estimateSavings(originalSize, variants) {
  if (!originalSize || !variants) return null;

  const totalVariantsSize = Object.values(variants).reduce(
    (sum, variant) => sum + (variant.size || 0),
    0
  );

  const averageVariantSize = totalVariantsSize / Object.keys(variants).length;
  const savingsPerRequest = originalSize - averageVariantSize;

  return {
    originalSize,
    totalVariantsSize,
    averageVariantSize: Math.round(averageVariantSize),
    savingsPerRequest: Math.round(savingsPerRequest),
    savingsPercent: calculateCompressionRatio(originalSize, averageVariantSize)
  };
}

export default {
  generateVariants,
  getImageMetadata,
  isAnimatedGif,
  calculateCompressionRatio,
  estimateSavings
};
