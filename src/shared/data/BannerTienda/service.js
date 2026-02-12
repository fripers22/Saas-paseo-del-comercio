/**
 * Tiendas Service
 * 
 * Servicio centralizado para obtener tiendas desde Supabase.
 * El cache es manejado EXCLUSIVAMENTE por el servidor mediante Node-Cache (1 hora TTL).
 * NO se usa cache en cliente (localStorage/sessionStorage).
 * 
 * Invalidación:
 * - Automática: TTL de 1 hora
 * - Manual: POST /api/tiendas/{id}?invalidate=true
 * 
 * @module shared/data/BannerTienda/service
 */

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene todas las tiendas activas
 * @returns {Promise<Array>} Array de tiendas
 */
export const getAllStores = async () => {
  try {
    const response = await fetch('/api/tiendas');
    
    if (!response.ok) {
      throw new Error('Error al obtener tiendas');
    }
    
    const data = await response.json();
    const stores = data.stores || [];
    
    return stores;
  } catch (error) {
    console.error('Error en getAllStores:', error);
    return [];
  }
};

/**
 * Obtiene tiendas por categoría
 * @param {string} categoryId - ID de la categoría
 * @returns {Promise<Array>} Array de tiendas
 */
export const getStoresByCategory = async (categoryId) => {
  try {
    const response = await fetch(`/api/tiendas?categoria=${categoryId}`);
    
    if (!response.ok) {
      throw new Error('Error al obtener tiendas por categoría');
    }
    
    const data = await response.json();
    const stores = data.stores || [];
    
    // ✅ LOG RESUMEN
    console.log(`📦 [TIENDAS] ${stores.length} tiendas cargadas`);
    
    return stores;
  } catch (error) {
    console.error('Error en getStoresByCategory:', error);
    return [];
  }
};

/**
 * Obtiene una tienda por ID
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<Object|null>} Tienda o null
 */
export const getStoreById = async (storeId) => {
  try {
    const response = await fetch(`/api/tiendas/${storeId}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error('Error al obtener tienda');
    }
    
    const data = await response.json();
    const store = data.store || null;
    
    return store;
  } catch (error) {
    console.error('Error en getStoreById:', error);
    return null;
  }
};
