/**
 * CARDS PRODUCTOS - Servicio de Productos desde Supabase
 * 
 * Funciones para consultar productos desde la base de datos Supabase.
 * Solo contiene lógica de consulta, sin datos estáticos.
 * 
 * @module shared/data/CardsProductos
 */

import { getAllProducts as getAllProductsService, getProductById as getProductByIdService } from './service';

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
  return await getAllProductsService(filters);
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
  return await getProductByIdService(productId);
};

/**
 * Obtiene productos de una tienda específica
 * @param {number|string} storeId - ID de la tienda
 * @param {Object} options - Opciones adicionales (status: null para mostrar todos)
 * @returns {Promise<Array>} Array de productos de la tienda
 */
export const getProductsByStore = async (storeId, options = {}) => {
  try {
    const filters = {
      storeId: storeId,
      ...options,
    };
    
    // Solo aplicar filtro de publicado si no se especifica status: null
    if (!('status' in options)) {
      filters.status = PRODUCT_STATUS.PUBLISHED;
    }
    
    return await getAllProducts(filters);
  } catch (error) {
    console.error(`Error al obtener productos de tienda ${storeId}:`, error);
    return [];
  }
};

/**
 * Obtiene productos destacados ordenados por score combinado
 * Combina visualizaciones (60%) y calificación promedio (40%)
 * 
 * Fórmula: score = (visualizaciones_norm * 0.6) + (rating_norm * 0.4)
 * 
 * @param {number} limit - Cantidad máxima de productos
 * @param {string} category - Categoría opcional para filtrar
 * @returns {Promise<Array>} Array de productos destacados ordenados
 */
export const getFeaturedProducts = async (limit = 10, category = null) => {
  try {
    const filters = {
      status: PRODUCT_STATUS.PUBLISHED,
      limit: limit * 3, // Obtener más para calcular mejor el ranking
    };
    
    if (category) {
      filters.category = category;
    }
    
    const products = await getAllProducts(filters);
    
    // Si no hay productos, retornar vacío
    if (!products || products.length === 0) {
      return [];
    }
    
    // Calcular score combinado para cada producto
    const maxViews = Math.max(...products.map(p => p.total_visualizaciones || 0), 1);
    
    const productsWithScore = products.map(product => {
      // Normalizar visualizaciones (0 a 1)
      const viewsNormalized = (product.total_visualizaciones || 0) / maxViews;
      
      // Normalizar calificación (0 a 1, donde 5.0 es el máximo)
      const ratingNormalized = (product.calificacion_promedio || 0) / 5.0;
      
      // Score combinado: 60% vistas + 40% rating
      const score = (viewsNormalized * 0.6) + (ratingNormalized * 0.4);
      
      return {
        ...product,
        _featuredScore: score
      };
    });
    
    // Ordenar por score descendente
    productsWithScore.sort((a, b) => b._featuredScore - a._featuredScore);
    
    // Retornar solo la cantidad solicitada
    return productsWithScore.slice(0, limit);
    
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
