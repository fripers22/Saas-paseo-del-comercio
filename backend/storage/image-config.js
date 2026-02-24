/**
 * =========================================
 * CONFIGURACIÓN: PROCESAMIENTO DE IMÁGENES
 * =========================================
 */

export const VARIANT_SIZES = {
  thumb: {
    width: 300,
    height: 300,
    fit: 'inside',
    quality: 70,
    description: 'Miniatura para cards y thumbnails'
  },
  medium: {
    width: 800,
    height: 800,
    fit: 'inside',
    quality: 75,
    description: 'Tamaño medio para listados y grids'
  },
  large: {
    width: 1600,
    height: 1600,
    fit: 'inside',
    quality: 80,
    description: 'Tamaño completo para detalles y zoom'
  }
};

export const SIZE_LIMITS = {
  logo: 2 * 1024 * 1024,
  icono: 3 * 1024 * 1024,
  principal: 3 * 1024 * 1024,
  producto: 5 * 1024 * 1024,
  banner: 6 * 1024 * 1024,
  fondo: 6 * 1024 * 1024,
  default: 5 * 1024 * 1024
};

export const SKIP_PROCESSING_TYPES = ['principal'];

export function shouldSkipProcessing(tipoImagen, mimeType) {
  if (!tipoImagen) return false;
  const tipo = tipoImagen.toLowerCase();
  const mime = (mimeType || '').toLowerCase();
  return SKIP_PROCESSING_TYPES.includes(tipo) && mime === 'image/gif';
}

export const SUPPORTED_FORMATS = {
  jpeg: { mime: 'image/jpeg', ext: '.jpg', quality: 75 },
  jpg: { mime: 'image/jpeg', ext: '.jpg', quality: 75 },
  png: { mime: 'image/png', ext: '.png', quality: 80 },
  webp: { mime: 'image/webp', ext: '.webp', quality: 75 },
  avif: { mime: 'image/avif', ext: '.avif', quality: 70 },
  gif: { mime: 'image/gif', ext: '.gif', quality: 80 }
};

export function getFormatConfig(mimetype) {
  if (!mimetype) return null;

  const format = mimetype.split('/')[1]?.toLowerCase();
  return SUPPORTED_FORMATS[format] || null;
}

export function isFormatSupported(mimetype) {
  return getFormatConfig(mimetype) !== null;
}

export function buildVariantKey(originalKey, variant) {
  const lastDotIndex = originalKey.lastIndexOf('.');
  const baseName = originalKey.substring(0, lastDotIndex);
  const extension = originalKey.substring(lastDotIndex);

  return `${baseName}-${variant}${extension}`;
}

export function getSizeLimit(tipoImagen) {
  if (!tipoImagen) return SIZE_LIMITS.default;

  const tipo = tipoImagen.toLowerCase();
  return SIZE_LIMITS[tipo] || SIZE_LIMITS.default;
}

export function validateImageConfig({ buffer, mimetype, tipoImagen }) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    return { valid: false, error: 'Buffer de imagen inválido' };
  }

  if (!isFormatSupported(mimetype)) {
    return {
      valid: false,
      error: `Formato no soportado: ${mimetype}. Usa JPG, PNG, WebP, AVIF o GIF`
    };
  }

  const limit = getSizeLimit(tipoImagen);
  if (buffer.length > limit) {
    const limitMB = (limit / 1024 / 1024).toFixed(1);
    const sizeMB = (buffer.length / 1024 / 1024).toFixed(1);
    return {
      valid: false,
      error: `Imagen demasiado grande: ${sizeMB}MB (máximo ${limitMB}MB para tipo "${tipoImagen}")`
    };
  }

  return { valid: true };
}

export function buildVariantsMetadata(variants) {
  return {
    thumb: variants.thumb || null,
    medium: variants.medium || null,
    large: variants.large || null,
    generatedAt: new Date().toISOString(),
    version: '1.0'
  };
}

export default {
  VARIANT_SIZES,
  SIZE_LIMITS,
  SKIP_PROCESSING_TYPES,
  shouldSkipProcessing,
  SUPPORTED_FORMATS,
  getFormatConfig,
  isFormatSupported,
  buildVariantKey,
  getSizeLimit,
  validateImageConfig,
  buildVariantsMetadata
};
