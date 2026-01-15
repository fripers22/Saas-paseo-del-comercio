/**
 * =========================================
 * SERVICIO: GESTIÓN DE TIENDAS
 * =========================================
 * 
 * Capa de servicio que implementa lógica de negocio
 * para operaciones relacionadas con tiendas.
 * 
 * @module backend/services/stores.service
 * @description Servicio de lógica de negocio para tiendas
 * @author Comercio en Santander
 * @created 2026-01-14
 */

import StoreModel from '../models/Store.model.js';
import { withRetry } from '../config/database.connection.config.js';

// =========================================
// OPERACIONES DE CONSULTA
// =========================================

/**
 * Obtener todas las tiendas con filtros y paginación
 * @param {Object} options - Opciones de consulta
 * @returns {Promise<Object>} { data: Array, total: number, page: number }
 */
export async function fetchAllStores(options = {}) {
  try {
    const {
      category = null,
      minRating = null,
      page = 1,
      pageSize = 10,
      orderBy = 'name',
      orderDirection = 'asc',
    } = options;

    // Calcular offset para paginación
    const offset = (page - 1) * pageSize;

    // Construir filtros
    const filters = {
      category,
      minRating,
      orderBy,
      orderDirection,
      limit: pageSize,
      offset,
    };

    // Obtener tiendas con retry
    const stores = await withRetry(() => StoreModel.getAll(filters));

    // Obtener total de registros (sin paginación)
    const allStores = await withRetry(() => 
      StoreModel.getAll({ category, minRating })
    );

    return {
      data: stores,
      total: allStores.length,
      page,
      pageSize,
      totalPages: Math.ceil(allStores.length / pageSize),
    };
  } catch (error) {
    console.error('❌ Error en fetchAllStores:', error);
    throw new Error(`No se pudieron obtener las tiendas: ${error.message}`);
  }
}

/**
 * Obtener una tienda por ID con sus productos
 * @param {number} storeId - ID de la tienda
 * @param {boolean} includeProducts - Si incluir productos
 * @returns {Promise<Object>} Tienda con productos
 */
export async function fetchStoreWithDetails(storeId, includeProducts = false) {
  try {
    // Obtener tienda
    const store = await withRetry(() => StoreModel.getById(storeId));

    if (!store) {
      throw new Error(`Tienda con ID ${storeId} no encontrada`);
    }

    // Si se solicitan productos, importar y obtener
    if (includeProducts) {
      const ProductModel = (await import('../models/Product.model.js')).default;
      const products = await withRetry(() => 
        ProductModel.getByStore(storeId, { limit: 50 })
      );
      
      return {
        ...store,
        products,
        productCount: products.length,
      };
    }

    return store;
  } catch (error) {
    console.error(`❌ Error en fetchStoreWithDetails(${storeId}):`, error);
    throw new Error(`No se pudo obtener la tienda: ${error.message}`);
  }
}

/**
 * Buscar tiendas por término
 * @param {string} searchTerm - Término de búsqueda
 * @param {Object} options - Opciones adicionales
 * @returns {Promise<Array>} Tiendas encontradas
 */
export async function searchStoresByTerm(searchTerm, options = {}) {
  try {
    if (!searchTerm || searchTerm.trim().length < 2) {
      throw new Error('El término de búsqueda debe tener al menos 2 caracteres');
    }

    const stores = await withRetry(() => StoreModel.search(searchTerm));

    // Aplicar filtros adicionales
    let filteredStores = stores;

    if (options.category) {
      filteredStores = filteredStores.filter(
        store => store.category === options.category
      );
    }

    if (options.minRating) {
      filteredStores = filteredStores.filter(
        store => store.rating >= options.minRating
      );
    }

    return filteredStores;
  } catch (error) {
    console.error('❌ Error en searchStoresByTerm:', error);
    throw new Error(`Error en búsqueda: ${error.message}`);
  }
}

/**
 * Obtener tiendas por categoría con estadísticas
 * @param {string} category - Categoría de tiendas
 * @returns {Promise<Object>} Tiendas y estadísticas
 */
export async function fetchStoresByCategory(category) {
  try {
    const stores = await withRetry(() => 
      StoreModel.getAll({ category, orderBy: 'rating', orderDirection: 'desc' })
    );

    // Calcular estadísticas
    const stats = {
      total: stores.length,
      averageRating: stores.reduce((sum, s) => sum + s.rating, 0) / stores.length || 0,
      topRated: stores.slice(0, 3),
    };

    return {
      category,
      stores,
      stats,
    };
  } catch (error) {
    console.error(`❌ Error en fetchStoresByCategory(${category}):`, error);
    throw new Error(`Error al obtener tiendas de categoría: ${error.message}`);
  }
}

// =========================================
// OPERACIONES DE ESCRITURA
// =========================================

/**
 * Crear una nueva tienda
 * @param {Object} storeData - Datos de la tienda
 * @returns {Promise<Object>} Tienda creada
 */
export async function createNewStore(storeData) {
  try {
    // Validar datos requeridos
    if (!storeData.name || !storeData.category) {
      throw new Error('Nombre y categoría son requeridos');
    }

    // Crear tienda con retry
    const newStore = await withRetry(() => StoreModel.create(storeData));

    console.log(`✅ Nueva tienda creada: ${newStore.name} (ID: ${newStore.id})`);
    return newStore;
  } catch (error) {
    console.error('❌ Error en createNewStore:', error);
    throw new Error(`No se pudo crear la tienda: ${error.message}`);
  }
}

/**
 * Actualizar información de una tienda
 * @param {number} storeId - ID de la tienda
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>} Tienda actualizada
 */
export async function updateStoreInfo(storeId, updates) {
  try {
    // Verificar que la tienda existe
    const existingStore = await StoreModel.getById(storeId);
    if (!existingStore) {
      throw new Error(`Tienda con ID ${storeId} no encontrada`);
    }

    // No permitir cambiar el ID
    if (updates.id) {
      delete updates.id;
    }

    // Actualizar con retry
    const updatedStore = await withRetry(() => 
      StoreModel.update(storeId, updates)
    );

    console.log(`✅ Tienda actualizada: ${storeId}`);
    return updatedStore;
  } catch (error) {
    console.error(`❌ Error en updateStoreInfo(${storeId}):`, error);
    throw new Error(`No se pudo actualizar la tienda: ${error.message}`);
  }
}

/**
 * Eliminar una tienda (también elimina productos por CASCADE)
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<Object>} Resultado de la operación
 */
export async function deleteStoreById(storeId) {
  try {
    // Verificar que la tienda existe
    const existingStore = await StoreModel.getById(storeId);
    if (!existingStore) {
      throw new Error(`Tienda con ID ${storeId} no encontrada`);
    }

    // Eliminar con retry
    await withRetry(() => StoreModel.delete(storeId));

    console.log(`✅ Tienda eliminada: ${storeId}`);
    return {
      success: true,
      message: `Tienda ${existingStore.name} eliminada correctamente`,
      deletedStoreId: storeId,
    };
  } catch (error) {
    console.error(`❌ Error en deleteStoreById(${storeId}):`, error);
    throw new Error(`No se pudo eliminar la tienda: ${error.message}`);
  }
}

// =========================================
// OPERACIONES ESPECIALES
// =========================================

/**
 * Actualizar calificación de una tienda
 * @param {number} storeId - ID de la tienda
 * @param {number} newRating - Nueva calificación (0-5)
 * @returns {Promise<Object>} Tienda actualizada
 */
export async function updateStoreRating(storeId, newRating) {
  try {
    if (newRating < 0 || newRating > 5) {
      throw new Error('La calificación debe estar entre 0 y 5');
    }

    const store = await StoreModel.getById(storeId);
    if (!store) {
      throw new Error(`Tienda con ID ${storeId} no encontrada`);
    }

    // Calcular nueva calificación promedio
    const currentTotal = store.rating * store.reviewCount;
    const newReviewCount = store.reviewCount + 1;
    const newAverageRating = (currentTotal + newRating) / newReviewCount;

    return await StoreModel.update(storeId, {
      rating: parseFloat(newAverageRating.toFixed(2)),
      reviewCount: newReviewCount,
    });
  } catch (error) {
    console.error(`❌ Error en updateStoreRating:`, error);
    throw new Error(`Error al actualizar calificación: ${error.message}`);
  }
}

/**
 * Obtener estadísticas generales de tiendas
 * @returns {Promise<Object>} Estadísticas
 */
export async function getStoresStatistics() {
  try {
    const allStores = await withRetry(() => StoreModel.getAll({}));

    const statsByCategory = {};
    
    allStores.forEach(store => {
      if (!statsByCategory[store.category]) {
        statsByCategory[store.category] = {
          count: 0,
          totalRating: 0,
        };
      }
      statsByCategory[store.category].count++;
      statsByCategory[store.category].totalRating += store.rating;
    });

    // Calcular promedios
    Object.keys(statsByCategory).forEach(category => {
      const stats = statsByCategory[category];
      stats.averageRating = stats.totalRating / stats.count;
      delete stats.totalRating;
    });

    return {
      totalStores: allStores.length,
      byCategory: statsByCategory,
      topRatedStores: allStores
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 10)
        .map(s => ({ id: s.id, name: s.name, rating: s.rating })),
    };
  } catch (error) {
    console.error('❌ Error en getStoresStatistics:', error);
    throw new Error(`Error al obtener estadísticas: ${error.message}`);
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  fetchAll: fetchAllStores,
  fetchWithDetails: fetchStoreWithDetails,
  search: searchStoresByTerm,
  fetchByCategory: fetchStoresByCategory,
  create: createNewStore,
  update: updateStoreInfo,
  delete: deleteStoreById,
  updateRating: updateStoreRating,
  getStatistics: getStoresStatistics,
};
