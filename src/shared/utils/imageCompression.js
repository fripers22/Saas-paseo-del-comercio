'use client';

/**
 * =========================================
 * UTILIDADES: COMPRESIÓN DE IMÁGENES
 * =========================================
 * 
 * Funciones para comprimir y optimizar imágenes en el cliente
 * antes de subirlas al servidor.
 * 
 * @module src/shared/utils/imageCompression
 */

/**
 * Límites de tamaño por tipo de imagen
 * (Debe coincidir con backend SIZE_LIMITS)
 */
export const SIZE_LIMITS = {
  logo: 2 * 1024 * 1024,       // 2MB
  icono: 3 * 1024 * 1024,      // 3MB
  principal: 3 * 1024 * 1024,  // 3MB
  producto: 5 * 1024 * 1024,   // 5MB
  banner: 6 * 1024 * 1024,     // 6MB
  fondo: 6 * 1024 * 1024,      // 6MB
  default: 5 * 1024 * 1024     // 5MB
};

/**
 * Obtiene el límite de tamaño para un tipo de imagen
 * @param {string} tipoImagen - Tipo de imagen (logo, producto, etc.)
 * @returns {number} Tamaño máximo en bytes
 */
export function getSizeLimit(tipoImagen) {
  if (!tipoImagen) return SIZE_LIMITS.default;
  const tipo = tipoImagen.toLowerCase();
  return SIZE_LIMITS[tipo] || SIZE_LIMITS.default;
}

/**
 * Comprime una imagen usando Canvas API
 * @param {File} file - Archivo de imagen a comprimir
 * @param {Object} options - Opciones de compresión
 * @param {number} options.maxWidth - Ancho máximo (default: 1200)
 * @param {number} options.maxHeight - Alto máximo (default: 1200)
 * @param {number} options.quality - Calidad 0-1 (default: 0.75)
 * @param {string} options.tipoImagen - Tipo de imagen para validación (logo, producto, etc.)
 * @returns {Promise<File>} Archivo comprimido
 */
export async function compressImage(file, options = {}) {
  return new Promise((resolve, reject) => {
    const {
      maxWidth = 1200,
      maxHeight = 1200,
      quality = 0.75,
      tipoImagen = 'default'
    } = options;

    // Validar que sea una imagen
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo no es una imagen válida'));
      return;
    }

    // Leer archivo
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          // Calcular nuevas dimensiones manteniendo aspect ratio
          let width = img.width;
          let height = img.height;

          if (width > maxWidth || height > maxHeight) {
            const aspectRatio = width / height;

            if (width > height) {
              width = maxWidth;
              height = Math.round(maxWidth / aspectRatio);
            } else {
              height = maxHeight;
              width = Math.round(maxHeight * aspectRatio);
            }
          }

          // Crear canvas y dibujar imagen redimensionada
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Convertir a blob comprimido
          canvas.toBlob(
            (blob) => {
              // Validar tamaño contra límite
              const sizeLimit = getSizeLimit(tipoImagen);
              if (blob.size > sizeLimit) {
                reject(
                  new Error(
                    `Imagen aún demasiado grande: ${(blob.size / 1024 / 1024).toFixed(2)}MB ` +
                    `(máximo ${(sizeLimit / 1024 / 1024).toFixed(1)}MB para tipo "${tipoImagen}")`
                  )
                );
                return;
              }

              // Crear nuevo File con el blob comprimido
              const compressedFile = new File(
                [blob],
                file.name,
                {
                  type: file.type,
                  lastModified: Date.now()
                }
              );

              console.log('🖼️ [COMPRESIÓN]', {
                original: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
                comprimida: `${(blob.size / 1024 / 1024).toFixed(2)}MB`,
                ratio: `${((1 - blob.size / file.size) * 100).toFixed(0)}% reducción`,
                dimensiones: `${width}x${height}`,
                tipoImagen
              });

              resolve(compressedFile);
            },
            file.type || 'image/jpeg',
            quality
          );
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error('No se pudo cargar la imagen'));
      };

      img.src = event.target.result;
    };

    reader.onerror = () => {
      reject(new Error('Error al leer el archivo'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Valida tamaño y tipo de imagen antes de comprimir
 * @param {File} file - Archivo a validar
 * @param {string} tipoImagen - Tipo de imagen
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validateImageFile(file, tipoImagen = 'default') {
  // Validar que sea imagen
  if (!file.type.startsWith('image/')) {
    return {
      valid: false,
      error: 'Solo se permiten imágenes. Formatos: JPG, PNG, WebP, AVIF, GIF'
    };
  }

  // Validar tamaño inicial (antes de comprimir)
  // Permitir hasta 20MB en el cliente (se comprimirá)
  const maxInitialSize = 20 * 1024 * 1024;
  if (file.size > maxInitialSize) {
    return {
      valid: false,
      error: `Archivo muy grande (${(file.size / 1024 / 1024).toFixed(1)}MB). Máximo 20MB`
    };
  }

  return { valid: true };
}

/**
 * Procesa una imagen: valida, comprime y retorna
 * @param {File} file - Archivo de imagen
 * @param {Object} options - Opciones de compresión
 * @returns {Promise<File>} Archivo procesado y comprimido
 */
export async function processImage(file, options = {}) {
  const tipoImagen = options.tipoImagen || 'default';

  // 1. Validar archivo
  const validation = validateImageFile(file, tipoImagen);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // 2. Comprimir imagen
  try {
    const compressedFile = await compressImage(file, {
      maxWidth: 1200,
      maxHeight: 1200,
      quality: 0.75,
      ...options
    });

    return compressedFile;
  } catch (error) {
    console.error('❌ Error comprimiendo imagen:', error);
    throw error;
  }
}

export default {
  SIZE_LIMITS,
  getSizeLimit,
  compressImage,
  validateImageFile,
  processImage
};
