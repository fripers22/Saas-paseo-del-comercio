/**
 * =========================================
 * UTILIDADES DE BASE DE DATOS
 * =========================================
 * 
 * Funciones auxiliares para operaciones comunes de base de datos
 * 
 * @module backend/utils/database.utils
 * @description Utilidades y helpers para operaciones de base de datos
 * @author Comercio en Santander
 * @created 2026-01-14
 */

import { supabaseClient, supabaseAdmin } from '../config/supabase.client.config.js';
import logger from '../../../../lib/logger.js';

const log = logger.child('db:utils');

// =========================================
// FORMATEO DE DATOS
// =========================================

/**
 * Formatea un precio para Colombia (COP)
 * @param {number} price - Precio a formatear
 * @returns {string} Precio formateado
 */
export function formatPrice(price) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Formatea una fecha para mostrar
 * @param {string|Date} date - Fecha a formatear
 * @returns {string} Fecha formateada
 */
export function formatDate(date) {
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

/**
 * Formatea una fecha con hora
 * @param {string|Date} date - Fecha a formatear
 * @returns {string} Fecha y hora formateada
 */
export function formatDateTime(date) {
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

// =========================================
// VALIDACIONES
// =========================================

/**
 * Valida si un ID es válido
 * @param {any} id - ID a validar
 * @returns {boolean}
 */
export function isValidId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

/**
 * Valida si un email es válido
 * @param {string} email - Email a validar
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Valida si un teléfono colombiano es válido
 * @param {string} phone - Teléfono a validar
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  // Formato: 3001234567 (10 dígitos, empieza con 3)
  const regex = /^3\d{9}$/;
  return regex.test(phone.replace(/\s/g, ''));
}

/**
 * Valida si una URL es válida
 * @param {string} url - URL a validar
 * @returns {boolean}
 */
export function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// =========================================
// PAGINACIÓN
// =========================================

/**
 * Calcula metadatos de paginación
 * @param {number} total - Total de registros
 * @param {number} page - Página actual
 * @param {number} pageSize - Tamaño de página
 * @returns {Object} Metadatos de paginación
 */
export function getPaginationMetadata(total, page, pageSize) {
  const totalPages = Math.ceil(total / pageSize);
  
  return {
    total,
    page,
    pageSize,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
    nextPage: page < totalPages ? page + 1 : null,
    prevPage: page > 1 ? page - 1 : null,
  };
}

/**
 * Valida parámetros de paginación
 * @param {number} page - Página solicitada
 * @param {number} pageSize - Tamaño de página
 * @returns {Object} Parámetros validados
 */
export function validatePagination(page, pageSize) {
  const validPage = Math.max(1, parseInt(page) || 1);
  const validPageSize = Math.min(100, Math.max(1, parseInt(pageSize) || 10));
  
  return {
    page: validPage,
    pageSize: validPageSize,
    offset: (validPage - 1) * validPageSize,
  };
}

// =========================================
// CONSULTAS DE UTILIDAD
// =========================================

/**
 * Cuenta registros en una tabla
 * @param {string} tableName - Nombre de la tabla
 * @param {Object} filters - Filtros opcionales
 * @returns {Promise<number>} Cantidad de registros
 */
export async function countRecords(tableName, filters = {}) {
  try {
    let query = supabaseClient
      .from(tableName)
      .select('*', { count: 'exact', head: true });
    
    // Aplicar filtros
    Object.keys(filters).forEach(key => {
      query = query.eq(key, filters[key]);
    });
    
    const { count, error } = await query;
    
    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error(`❌ Error al contar registros en ${tableName}:`, error);
    return 0;
  }
}

/**
 * Verifica si existe un registro
 * @param {string} tableName - Nombre de la tabla
 * @param {string} column - Nombre de la columna
 * @param {any} value - Valor a buscar
 * @returns {Promise<boolean>}
 */
export async function recordExists(tableName, column, value) {
  try {
    const { data, error } = await supabaseClient
      .from(tableName)
      .select('id')
      .eq(column, value)
      .limit(1);
    
    if (error) throw error;
    return data && data.length > 0;
  } catch (error) {
    console.error(`❌ Error al verificar existencia:`, error);
    return false;
  }
}

/**
 * Ejecuta una consulta SQL directa (solo con admin)
 * @param {string} sql - Consulta SQL
 * @returns {Promise<any>}
 */
export async function executeRawSQL(sql) {
  if (!supabaseAdmin) {
    throw new Error('Se requiere Service Role Key para ejecutar SQL directo');
  }
  
  try {
    const { data, error } = await supabaseAdmin.rpc('exec_sql', { sql_query: sql });
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al ejecutar SQL:', error);
    throw error;
  }
}

// =========================================
// SANITIZACIÓN
// =========================================

/**
 * Sanitiza un string para búsquedas
 * @param {string} input - String a sanitizar
 * @returns {string} String sanitizado
 */
export function sanitizeSearchTerm(input) {
  if (!input) return '';
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remover caracteres peligrosos
    .replace(/\s+/g, ' ') // Normalizar espacios
    .substring(0, 200); // Limitar longitud
}

/**
 * Limpia un objeto removiendo propiedades undefined/null
 * @param {Object} obj - Objeto a limpiar
 * @returns {Object} Objeto limpio
 */
export function cleanObject(obj) {
  const cleaned = {};
  
  Object.keys(obj).forEach(key => {
    if (obj[key] !== undefined && obj[key] !== null) {
      cleaned[key] = obj[key];
    }
  });
  
  return cleaned;
}

// =========================================
// MANEJO DE ERRORES
// =========================================

/**
 * Formatea errores de Supabase para el usuario
 * @param {Error} error - Error de Supabase
 * @returns {Object} Error formateado
 */
export function formatSupabaseError(error) {
  const errorMap = {
    '23505': 'Este registro ya existe (duplicado)',
    '23503': 'Referencia inválida (foreign key)',
    '23502': 'Campo requerido faltante (not null)',
    '42P01': 'Tabla no encontrada',
    'PGRST116': 'El registro no fue encontrado',
  };
  
  const code = error.code || error.status || 'UNKNOWN';
  const message = errorMap[code] || error.message || 'Error desconocido';
  
  return {
    code,
    message,
    details: error.details || null,
    hint: error.hint || null,
  };
}

/**
 * Clase de error personalizada para la base de datos
 */
export class DatabaseError extends Error {
  constructor(message, code = 'DB_ERROR', details = null) {
    super(message);
    this.name = 'DatabaseError';
    this.code = code;
    this.details = details;
  }
}

// =========================================
// LOGGING
// =========================================

/**
 * Log de operaciones de base de datos
 * @param {string} operation - Tipo de operación
 * @param {string} table - Tabla afectada
 * @param {any} details - Detalles adicionales
 */
export function logDatabaseOperation(operation, table, details = {}) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    operation,
    table,
    ...details,
  };
  
  // En producción, esto iría a un sistema de logging real
  log.info('DB Operation', logEntry);
}

// =========================================
// CACHÉ SIMPLE
// =========================================

const cache = new Map();

/**
 * Obtiene un valor del caché
 * @param {string} key - Clave del caché
 * @returns {any|null}
 */
export function getCached(key) {
  const cached = cache.get(key);
  
  if (!cached) return null;
  
  // Verificar si expiró
  if (Date.now() > cached.expiry) {
    cache.delete(key);
    return null;
  }
  
  return cached.value;
}

/**
 * Guarda un valor en el caché
 * @param {string} key - Clave del caché
 * @param {any} value - Valor a guardar
 * @param {number} ttl - Tiempo de vida en ms (default: 5 min)
 */
export function setCached(key, value, ttl = 300000) {
  cache.set(key, {
    value,
    expiry: Date.now() + ttl,
  });
}

/**
 * Limpia el caché completamente
 */
export function clearCache() {
  cache.clear();
}

/**
 * Limpia entradas del caché que coincidan con un patrón
 * @param {string} pattern - Patrón a buscar
 */
export function clearCacheByPattern(pattern) {
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  // Formateo
  formatPrice,
  formatDate,
  formatDateTime,
  
  // Validaciones
  isValidId,
  isValidEmail,
  isValidPhone,
  isValidUrl,
  
  // Paginación
  getPaginationMetadata,
  validatePagination,
  
  // Consultas
  countRecords,
  recordExists,
  executeRawSQL,
  
  // Sanitización
  sanitizeSearchTerm,
  cleanObject,
  
  // Errores
  formatSupabaseError,
  DatabaseError,
  
  // Logging
  logDatabaseOperation,
  
  // Caché
  getCached,
  setCached,
  clearCache,
  clearCacheByPattern,
};
