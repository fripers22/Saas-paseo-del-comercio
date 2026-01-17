/**
 * CARDS PRODUCTOS - Servicio de Productos desde Supabase
 * 
 * Funciones para consultar productos desde la base de datos Supabase.
 * Solo contiene lógica de consulta, sin datos estáticos.
 * 
 * @module shared/data/CardsProductos
 */

// ========== CONSTANTES ==========

/**
 * Estados de producto (valores del enum en Supabase)
 */
export const PRODUCT_STATUS = {
  PUBLISHED: 'publicado',
  OUT_OF_STOCK: 'agotado',
  DELETED: 'eliminado',
  INACTIVE: 'inactivo',
};

// ========== FUNCIONES DE CONSULTA A SUPABASE ==========

/**
 * Obtiene todos los productos desde Supabase
 * @param {Object} filters - Filtros opcionales (category, storeId, status, limit, offset)
 * @returns {Promise<Array>} Array de productos
 */
export const getAllProducts = async (filters = {}) => {
  try {
    const response = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(filters),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Error en API:', errorData);
      throw new Error(errorData.error || 'Error al obtener productos');
    }
    
    const data = await response.json();
    return data.products || [];
  } catch (error) {
    console.error('Error en getAllProducts:', error);
    return [];
  }
};

/**
 * Obtiene productos de una categoría específica
 * @param {string} categoryId - ID de la categoría (ej: 'technology', 'food')
 * @param {Object} options - Opciones adicionales (limit, offset)
 * @returns {Promise<Array>} Array de productos de la categoría
 */
export const getProductsByCategory = async (categoryId, options = {}) => {
  try {
    const filters = {
      category: categoryId,
      status: PRODUCT_STATUS.PUBLISHED,
      ...options,
    };
    
    return await getAllProducts(filters);
  } catch (error) {
    console.error(`Error al obtener productos de categoría ${categoryId}:`, error);
    return [];
  }
};

/**
 * Obtiene un producto por su ID
 * @param {number|string} productId - ID del producto
 * @returns {Promise<Object|null>} Producto encontrado o null
 */
export const getProductById = async (productId) => {
  try {
    const response = await fetch(`/api/products/${productId}`);
    
    if (!response.ok) {
      throw new Error('Producto no encontrado');
    }
    
    const data = await response.json();
    return data.product || null;
  } catch (error) {
    console.error(`Error al obtener producto ${productId}:`, error);
    return null;
  }
};

/**
 * Obtiene productos de una tienda específica
 * @param {number|string} storeId - ID de la tienda
 * @param {Object} options - Opciones adicionales
 * @returns {Promise<Array>} Array de productos de la tienda
 */
export const getProductsByStore = async (storeId, options = {}) => {
  try {
    const filters = {
      storeId: storeId,
      status: PRODUCT_STATUS.PUBLISHED,
      ...options,
    };
    
    return await getAllProducts(filters);
  } catch (error) {
    console.error(`Error al obtener productos de tienda ${storeId}:`, error);
    return [];
  }
};

/**
 * Obtiene productos destacados (mejor valorados)
 * @param {number} limit - Cantidad máxima de productos
 * @param {string} category - Categoría opcional para filtrar
 * @returns {Promise<Array>} Array de productos destacados
 */
export const getFeaturedProducts = async (limit = 10, category = null) => {
  try {
    const filters = {
      status: PRODUCT_STATUS.PUBLISHED,
      limit: limit,
    };
    
    if (category) {
      filters.category = category;
    }
    
    return await getAllProducts(filters);
  } catch (error) {
    console.error('Error al obtener productos destacados:', error);
    return [];
  }
};

/**
 * Busca productos por término de búsqueda
 * @param {string} searchTerm - Término a buscar
 * @param {Object} options - Opciones adicionales (category, limit)
 * @returns {Promise<Array>} Array de productos que coinciden
 */
export const searchProducts = async (searchTerm, options = {}) => {
  try {
    const filters = {
      search: searchTerm,
      status: PRODUCT_STATUS.PUBLISHED,
      ...options,
    };
    
    return await getAllProducts(filters);
  } catch (error) {
    console.error('Error al buscar productos:', error);
    return [];
  }
};
