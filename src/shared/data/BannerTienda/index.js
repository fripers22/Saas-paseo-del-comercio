/**
 * Tiendas Service
 * 
 * Servicio centralizado para consultar datos de tiendas desde Supabase.
 * Todas las funciones consultan la base de datos directamente.
 * 
 * Funcionalidades:
 * - Obtener todas las tiendas activas
 * - Filtrar tiendas por categoría de productos
 * - Obtener una tienda por ID
 * - Buscar tiendas por nombre
 * - Obtener tiendas destacadas
 * 
 * @module shared/data/Tiendas
 */

/**
 * Obtiene todas las tiendas activas de la base de datos
 * @returns {Promise<Array>} Array de tiendas
 */
export async function getAllStores() {
  try {
    const response = await fetch('/api/tiendas');
    
    if (!response.ok) {
      throw new Error('Error al obtener tiendas');
    }
    
    const data = await response.json();
    return data.stores || [];
  } catch (error) {
    console.error('Error en getAllStores:', error);
    return [];
  }
}

/**
 * Obtiene tiendas que tienen al menos un producto de la categoría especificada
 * @param {string} categoryId - ID de la categoría (ej: 'technology', 'food', 'fashion')
 * @returns {Promise<Array>} Array de tiendas con productos en esa categoría
 */
export async function getStoresByCategory(categoryId) {
  try {
    const response = await fetch(`/api/tiendas?categoria=${categoryId}`);
    
    if (!response.ok) {
      throw new Error('Error al obtener tiendas por categoría');
    }
    
    const data = await response.json();
    return data.stores || [];
  } catch (error) {
    console.error('Error en getStoresByCategory:', error);
    return [];
  }
}

/**
 * Obtiene una tienda específica por su ID
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<Object|null>} Objeto de tienda o null si no existe
 */
export async function getStoreById(storeId) {
  try {
    const response = await fetch(`/api/tiendas/${storeId}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error('Error al obtener tienda');
    }
    
    const data = await response.json();
    return data.store || null;
  } catch (error) {
    console.error('Error en getStoreById:', error);
    return null;
  }
}

/**
 * Busca tiendas por término de búsqueda
 * @param {string} searchTerm - Término para buscar en nombre o descripción
 * @returns {Promise<Array>} Array de tiendas que coinciden con la búsqueda
 */
export async function searchStores(searchTerm) {
  try {
    const response = await fetch(`/api/tiendas?search=${encodeURIComponent(searchTerm)}`);
    
    if (!response.ok) {
      throw new Error('Error al buscar tiendas');
    }
    
    const data = await response.json();
    return data.stores || [];
  } catch (error) {
    console.error('Error en searchStores:', error);
    return [];
  }
}

/**
 * Obtiene tiendas destacadas (con productos activos)
 * @param {number} limit - Límite de tiendas a retornar (default: 10)
 * @returns {Promise<Array>} Array de tiendas destacadas
 */
export async function getFeaturedStores(limit = 10) {
  try {
    const response = await fetch(`/api/tiendas?destacadas=true&limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Error al obtener tiendas destacadas');
    }
    
    const data = await response.json();
    return data.stores || [];
  } catch (error) {
    console.error('Error en getFeaturedStores:', error);
    return [];
  }
}

/**
 * Obtiene el conteo de productos por tienda
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<number>} Cantidad de productos activos
 */
export async function getStoreProductCount(storeId) {
  try {
    const response = await fetch(`/api/tiendas/${storeId}/productos/count`);
    
    if (!response.ok) {
      throw new Error('Error al obtener conteo de productos');
    }
    
    const data = await response.json();
    return data.count || 0;
  } catch (error) {
    console.error('Error en getStoreProductCount:', error);
    return 0;
  }
}

// Exportación por defecto
export default {
  getAllStores,
  getStoresByCategory,
  getStoreById,
  searchStores,
  getFeaturedStores,
  getStoreProductCount,
};
