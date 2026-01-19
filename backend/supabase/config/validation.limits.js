/**
 * =========================================
 * LÍMITES DE VALIDACIÓN - BACKEND
 * =========================================
 * 
 * Constantes centralizadas para validación de datos
 * Deben coincidir con los límites del frontend
 * 
 * @module backend/config/validation.limits
 * @description Límites de validación para productos
 */

export const VALIDATION_LIMITS = {
  // Producto
  PRODUCT_NAME: { min: 3, max: 100 },
  PRODUCT_DESCRIPTION: { min: 10, max: 1000 },
  PRODUCT_PRICE: { min: 100, max: 100000000 },
  PRODUCT_QUANTITY: { min: 0, max: 10000 },
  
  // Imágenes
  IMAGES: { min: 1, max: 5, sizeInMB: 5 },
  
  // Etiquetas
  TAGS: { min: 0, max: 10, nameMax: 100, colorMax: 50 },
  
  // Características
  DETAILS: { min: 0, max: 15, nameMax: 100, valueMax: 500 }
};

/**
 * Validar longitud de string
 */
export function validateStringLength(value, fieldName, min, max) {
  if (!value || typeof value !== 'string') {
    return { valid: false, error: `${fieldName} debe ser un texto válido` };
  }
  
  const trimmed = value.trim();
  
  if (trimmed.length < min) {
    return { valid: false, error: `${fieldName} debe tener al menos ${min} caracteres` };
  }
  
  if (trimmed.length > max) {
    return { valid: false, error: `${fieldName} no puede superar ${max} caracteres` };
  }
  
  return { valid: true, value: trimmed };
}

/**
 * Validar rango numérico
 */
export function validateNumberRange(value, fieldName, min, max) {
  const num = parseFloat(value);
  
  if (isNaN(num)) {
    return { valid: false, error: `${fieldName} debe ser un número válido` };
  }
  
  if (num < min) {
    return { valid: false, error: `${fieldName} debe ser al menos ${min}` };
  }
  
  if (num > max) {
    return { valid: false, error: `${fieldName} no puede superar ${max}` };
  }
  
  return { valid: true, value: num };
}

/**
 * Validar cantidad de items en array
 */
export function validateArrayLength(array, fieldName, min, max) {
  if (!Array.isArray(array)) {
    return { valid: false, error: `${fieldName} debe ser un array` };
  }
  
  if (array.length < min) {
    return { valid: false, error: `Debes incluir al menos ${min} ${fieldName}` };
  }
  
  if (array.length > max) {
    return { valid: false, error: `No puedes incluir más de ${max} ${fieldName}` };
  }
  
  return { valid: true };
}

/**
 * Sanitizar string (básico)
 */
export function sanitizeString(value) {
  if (!value || typeof value !== 'string') return '';
  
  return value
    .trim()
    .replace(/[<>]/g, '') // Remover < y > para prevenir tags HTML básicos
    .substring(0, 10000); // Límite máximo absoluto
}
