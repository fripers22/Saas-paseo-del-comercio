/**
 * =========================================
 * CONFIGURACIÓN DE CONEXIÓN A BASE DE DATOS
 * =========================================
 * 
 * Este archivo centraliza la configuración de conexión
 * y proporciona utilidades para manejar la base de datos.
 * 
 * @module backend/config/database.connection.config
 * @description Configuración centralizada de conexión a PostgreSQL vía Supabase
 * @author Comercio en Santander
 * @created 2026-01-14
 */

import { supabaseClient, supabaseAdmin, testConnection } from './supabase.client.config.js';

// =========================================
// CONFIGURACIÓN DE LA BASE DE DATOS
// =========================================

/**
 * Configuración de tablas de la base de datos
 */
export const DATABASE_TABLES = {
  STORES: 'tienda',
  PRODUCTS: 'producto',
  CATEGORIES: 'categories',
  USERS: 'users',
};

/**
 * Configuración de esquemas
 */
export const DATABASE_SCHEMAS = {
  PUBLIC: 'public',
  AUTH: 'auth',
  STORAGE: 'storage',
};

/**
 * Nombres de columnas comunes
 */
export const COMMON_COLUMNS = {
  ID: 'id',
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at',
  DELETED_AT: 'deleted_at',
};

// =========================================
// POLÍTICAS DE RETRY
// =========================================

/**
 * Configuración de reintentos para operaciones de base de datos
 */
export const RETRY_CONFIG = {
  maxRetries: 3,
  initialDelay: 1000, // 1 segundo
  maxDelay: 10000, // 10 segundos
  factor: 2, // Multiplicador exponencial
};

/**
 * Ejecuta una operación con política de reintentos
 * @param {Function} operation - Función asíncrona a ejecutar
 * @param {Object} config - Configuración de reintentos
 * @returns {Promise<any>} Resultado de la operación
 */
export async function withRetry(operation, config = RETRY_CONFIG) {
  let lastError;
  let delay = config.initialDelay;

  for (let attempt = 1; attempt <= config.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (attempt < config.maxRetries) {
        console.warn(
          `⚠️ Intento ${attempt} fallido. Reintentando en ${delay}ms...`,
          error.message
        );
        
        await new Promise(resolve => setTimeout(resolve, delay));
        delay = Math.min(delay * config.factor, config.maxDelay);
      }
    }
  }

  throw new Error(
    `❌ Operación falló después de ${config.maxRetries} intentos: ${lastError.message}`
  );
}

// =========================================
// HEALTH CHECK
// =========================================

/**
 * Verifica el estado de salud de la base de datos
 * @returns {Promise<Object>} Estado de la base de datos
 */
export async function checkDatabaseHealth() {
  try {
    const startTime = Date.now();
    
    // Verificar conexión
    const isConnected = await testConnection();
    
    // Medir latencia
    const latency = Date.now() - startTime;
    
    // Obtener estadísticas de tablas
    const { data: storesCount } = await supabaseClient
      .from(DATABASE_TABLES.STORES)
      .select('*', { count: 'exact', head: true });
    
    const { data: productsCount } = await supabaseClient
      .from(DATABASE_TABLES.PRODUCTS)
      .select('*', { count: 'exact', head: true });
    
    return {
      status: isConnected ? 'healthy' : 'unhealthy',
      latency: `${latency}ms`,
      timestamp: new Date().toISOString(),
      tables: {
        stores: storesCount || 0,
        products: productsCount || 0,
      },
    };
  } catch (error) {
    return {
      status: 'error',
      message: error.message,
      timestamp: new Date().toISOString(),
    };
  }
}

// =========================================
// TRANSACCIONES
// =========================================

/**
 * Ejecuta múltiples operaciones en una transacción
 * Nota: Supabase no soporta transacciones multi-query directamente,
 * pero podemos simularlas con rollback manual
 * 
 * @param {Array<Function>} operations - Array de funciones asíncronas
 * @returns {Promise<Array>} Resultados de las operaciones
 */
export async function executeTransaction(operations) {
  const results = [];
  const rollbackOperations = [];

  try {
    for (const operation of operations) {
      const result = await operation.execute();
      results.push(result);
      
      if (operation.rollback) {
        rollbackOperations.push(operation.rollback);
      }
    }
    
    return { success: true, results };
  } catch (error) {
    console.error('❌ Error en transacción, ejecutando rollback...');
    
    // Ejecutar operaciones de rollback en orden inverso
    for (const rollback of rollbackOperations.reverse()) {
      try {
        await rollback();
      } catch (rollbackError) {
        console.error('❌ Error en rollback:', rollbackError);
      }
    }
    
    throw new Error(`Transacción fallida: ${error.message}`);
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export {
  supabaseClient,
  supabaseAdmin,
  testConnection,
};

export default {
  client: supabaseClient,
  admin: supabaseAdmin,
  tables: DATABASE_TABLES,
  schemas: DATABASE_SCHEMAS,
  columns: COMMON_COLUMNS,
  testConnection,
  checkHealth: checkDatabaseHealth,
  withRetry,
  executeTransaction,
};
