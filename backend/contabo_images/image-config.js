/**
 * =========================================
 * CONFIGURACIÓN: PROCESAMIENTO DE IMÁGENES
 * =========================================
 * 
 * Configuración centralizada para optimización de imágenes.
 * Define tamaños de variantes, límites por tipo, y tipos que NO se procesan.
 * 
 * @module backend/contabo_images/image-config
 * @author Comercio en Santander
 * @created 2026-02-08
 */

// =========================================
// TAMAÑOS DE VARIANTES
// =========================================

/**
 * Configuración de tamaños para variantes de imágenes
 * Cada variante se redimensiona manteniendo aspect ratio
 */
export const VARIANT_SIZES = {
  thumb: {
    width: 300,
    height: 300,
    fit: 'inside', // contain sin crop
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

// =========================================
// LÍMITES POR TIPO DE IMAGEN
// =========================================

/**
 * Límites de tamaño según tipo de imagen
 * Los límites son progresivos: logo < producto < banner
 */
export const SIZE_LIMITS = {
  logo: 2 * 1024 * 1024,        // 2MB - Logos de organizaciones/tiendas
  icono: 3 * 1024 * 1024,       // 3MB - Iconos de plazoletas (puede ser GIF animado)
  principal: 3 * 1024 * 1024,   // 3MB - Imagen principal de plazoletas (GIF animado)
  producto: 5 * 1024 * 1024,    // 5MB - Imágenes de productos
  banner: 6 * 1024 * 1024,      // 6MB - Banners y fondos
  fondo: 6 * 1024 * 1024,       // 6MB - Fondos de plazoletas/organizaciones
  default: 5 * 1024 * 1024      // 5MB - Límite por defecto
};

// =========================================
// TIPOS QUE NO SE PROCESAN
// =========================================

/**
 * Tipos de imagen que NO deben procesarse (mantener originales)
 * SOLO aplica a GIFs animados de plazoletas con tipo principal
 */
export const SKIP_PROCESSING_TYPES = [
  'principal'
];

/**
 * Verifica si un tipo de imagen debe saltear el procesamiento
 * @param {string} tipoImagen - Tipo de imagen
 * @param {string} mimeType - Tipo MIME
 * @returns {boolean} true si debe saltearse
 */
export function shouldSkipProcessing(tipoImagen, mimeType) {
  if (!tipoImagen) return false;
  const tipo = tipoImagen.toLowerCase();
  const mime = (mimeType || '').toLowerCase();
  return SKIP_PROCESSING_TYPES.includes(tipo) && mime === 'image/gif';
}

// =========================================
// FORMATOS SOPORTADOS
// =========================================

/**
 * Formatos que se pueden procesar con Sharp
 */
export const SUPPORTED_FORMATS = {
  jpeg: { mime: 'image/jpeg', ext: '.jpg', quality: 75 },
  jpg: { mime: 'image/jpeg', ext: '.jpg', quality: 75 },
  png: { mime: 'image/png', ext: '.png', quality: 80 },
  webp: { mime: 'image/webp', ext: '.webp', quality: 75 },
  avif: { mime: 'image/avif', ext: '.avif', quality: 70 },
  gif: { mime: 'image/gif', ext: '.gif', quality: 80 }
};

/**
 * Obtiene configuración de formato desde mimetype
 * @param {string} mimetype - Tipo MIME (ej: 'image/jpeg')
 * @returns {Object|null} Configuración del formato o null
 */
export function getFormatConfig(mimetype) {
  if (!mimetype) return null;
  
  const format = mimetype.split('/')[1]?.toLowerCase();
  return SUPPORTED_FORMATS[format] || null;
}

/**
 * Verifica si un formato es compatible con procesamiento
 * @param {string} mimetype - Tipo MIME
 * @returns {boolean} true si es soportado
 */
export function isFormatSupported(mimetype) {
  return getFormatConfig(mimetype) !== null;
}

// =========================================
// NOMENCLATURA DE ARCHIVOS
// =========================================

/**
 * Genera nombre de archivo para variante
 * @param {string} originalKey - Key original del archivo
 * @param {string} variant - Nombre de variante (thumb, medium, large)
 * @returns {string} Nuevo key con sufijo de variante
 * @example
 *   'productos/123-imagen.jpg' + 'thumb' -> 'productos/123-imagen-thumb.jpg'
 */
export function buildVariantKey(originalKey, variant) {
  const lastDotIndex = originalKey.lastIndexOf('.');
  const baseName = originalKey.substring(0, lastDotIndex);
  const extension = originalKey.substring(lastDotIndex);
  
  return `${baseName}-${variant}${extension}`;
}

/**
 * Obtiene el límite de tamaño para un tipo de imagen
 * @param {string} tipoImagen - Tipo de imagen
 * @returns {number} Tamaño máximo en bytes
 */
export function getSizeLimit(tipoImagen) {
  if (!tipoImagen) return SIZE_LIMITS.default;
  
  const tipo = tipoImagen.toLowerCase();
  return SIZE_LIMITS[tipo] || SIZE_LIMITS.default;
}

// =========================================
// VALIDACIÓN
// =========================================

/**
 * Valida configuración de imagen antes de procesar
 * @param {Object} options - Opciones de validación
 * @param {Buffer} options.buffer - Buffer de la imagen
 * @param {string} options.mimetype - Tipo MIME
 * @param {string} options.tipoImagen - Tipo de imagen
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validateImageConfig({ buffer, mimetype, tipoImagen }) {
  // Validar buffer
  if (!buffer || !Buffer.isBuffer(buffer)) {
    return { valid: false, error: 'Buffer de imagen inválido' };
  }

  // Validar formato
  if (!isFormatSupported(mimetype)) {
    return { 
      valid: false, 
      error: `Formato no soportado: ${mimetype}. Usa JPG, PNG, WebP, AVIF o GIF` 
    };
  }

  // Validar tamaño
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

// =========================================
// METADATOS
// =========================================

/**
 * Estructura de metadatos de variantes para guardar en BD
 * @param {Object} variants - Objeto con variantes generadas
 * @returns {Object} Metadata estructurado
 */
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
  SUPPORTED_FORMATS,
  shouldSkipProcessing,
  getFormatConfig,
  isFormatSupported,
  buildVariantKey,
  getSizeLimit,
  validateImageConfig,
  buildVariantsMetadata
};
