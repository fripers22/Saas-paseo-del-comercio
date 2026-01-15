/**
 * =========================================
 * SERVICIO: GESTIÓN DE PRODUCTOS
 * =========================================
 * 
 * Capa de servicio que implementa lógica de negocio
 * para operaciones relacionadas con productos.
 * 
 * @module backend/services/products.service
 * @description Servicio de lógica de negocio para productos
 * @author Comercio en Santander
 * @created 2026-01-14
 */

import ProductModel from '../models/Product.model.js';
import StoreModel from '../models/Store.model.js';
import { withRetry } from '../config/database.connection.config.js';

// =========================================
// OPERACIONES DE CONSULTA
// =========================================

/**
 * Obtener todos los productos con filtros y paginación
 * @param {Object} options - Opciones de consulta
 * @returns {Promise<Object>} { data: Array, total: number, page: number }
 */
export async function fetchAllProducts(options = {}) {
  try {
    const {
      storeId = null,
      category = null,
      isFeatured = null,
      isNew = null,
      inStock = false,
      minPrice = null,
      maxPrice = null,
      page = 1,
      pageSize = 20,
      orderBy = 'name',
      orderDirection = 'asc',
    } = options;

    // Calcular offset para paginación
    const offset = (page - 1) * pageSize;

    // Construir filtros
    const filters = {
      storeId,
      category,
      isFeatured,
      isNew,
      inStock,
      minPrice,
      maxPrice,
      orderBy,
      orderDirection,
      limit: pageSize,
      offset,
    };

    // Obtener productos con retry
    const products = await withRetry(() => ProductModel.getAll(filters));

    // Obtener total de registros (sin paginación)
    const allProducts = await withRetry(() => 
      ProductModel.getAll({ storeId, category, isFeatured, isNew, inStock, minPrice, maxPrice })
    );

    return {
      data: products,
      total: allProducts.length,
      page,
      pageSize,
      totalPages: Math.ceil(allProducts.length / pageSize),
    };
  } catch (error) {
    console.error('❌ Error en fetchAllProducts:', error);
    throw new Error(`No se pudieron obtener los productos: ${error.message}`);
  }
}

/**
 * Obtener un producto por ID con información de tienda
 * @param {number} productId - ID del producto
 * @param {boolean} includeStore - Si incluir info de tienda
 * @returns {Promise<Object>} Producto con tienda
 */
export async function fetchProductWithDetails(productId, includeStore = false) {
  try {
    // Obtener producto
    const product = await withRetry(() => ProductModel.getById(productId));

    if (!product) {
      throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    // Si se solicita info de tienda
    if (includeStore && product.store_id) {
      const store = await withRetry(() => StoreModel.getById(product.store_id));
      
      return {
        ...product,
        store: store ? {
          id: store.id,
          name: store.name,
          logo: store.logo,
          rating: store.rating,
        } : null,
      };
    }

    return product;
  } catch (error) {
    console.error(`❌ Error en fetchProductWithDetails(${productId}):`, error);
    throw new Error(`No se pudo obtener el producto: ${error.message}`);
  }
}

/**
 * Obtener productos de una tienda específica
 * @param {number} storeId - ID de la tienda
 * @param {Object} options - Opciones adicionales
 * @returns {Promise<Object>} Productos y metadata
 */
export async function fetchProductsByStore(storeId, options = {}) {
  try {
    // Verificar que la tienda existe
    const store = await withRetry(() => StoreModel.getById(storeId));
    if (!store) {
      throw new Error(`Tienda con ID ${storeId} no encontrada`);
    }

    const products = await withRetry(() => 
      ProductModel.getByStore(storeId, options)
    );

    return {
      storeId,
      storeName: store.name,
      products,
      count: products.length,
    };
  } catch (error) {
    console.error(`❌ Error en fetchProductsByStore(${storeId}):`, error);
    throw new Error(`No se pudieron obtener productos: ${error.message}`);
  }
}

/**
 * Obtener productos destacados de una tienda
 * @param {number} storeId - ID de la tienda
 * @param {number} limit - Cantidad máxima
 * @returns {Promise<Array>} Productos destacados
 */
export async function fetchFeaturedProducts(storeId, limit = 8) {
  try {
    const products = await withRetry(() => 
      ProductModel.getFeatured(storeId, limit)
    );

    return products;
  } catch (error) {
    console.error(`❌ Error en fetchFeaturedProducts:`, error);
    throw new Error(`Error al obtener productos destacados: ${error.message}`);
  }
}

/**
 * Buscar productos por término
 * @param {string} searchTerm - Término de búsqueda
 * @param {Object} filters - Filtros adicionales
 * @returns {Promise<Array>} Productos encontrados
 */
export async function searchProductsByTerm(searchTerm, filters = {}) {
  try {
    if (!searchTerm || searchTerm.trim().length < 2) {
      throw new Error('El término de búsqueda debe tener al menos 2 caracteres');
    }

    let products = await withRetry(() => ProductModel.search(searchTerm));

    // Aplicar filtros adicionales
    if (filters.category) {
      products = products.filter(p => p.category === filters.category);
    }

    if (filters.storeId) {
      products = products.filter(p => p.store_id === filters.storeId);
    }

    if (filters.inStock) {
      products = products.filter(p => p.stock > 0);
    }

    if (filters.minPrice) {
      products = products.filter(p => p.price >= filters.minPrice);
    }

    if (filters.maxPrice) {
      products = products.filter(p => p.price <= filters.maxPrice);
    }

    return products;
  } catch (error) {
    console.error('❌ Error en searchProductsByTerm:', error);
    throw new Error(`Error en búsqueda: ${error.message}`);
  }
}

// =========================================
// OPERACIONES DE ESCRITURA
// =========================================

/**
 * Crear un nuevo producto
 * @param {Object} productData - Datos del producto
 * @returns {Promise<Object>} Producto creado
 */
export async function createNewProduct(productData) {
  try {
    // Validar que la tienda existe
    if (productData.store_id) {
      const store = await StoreModel.getById(productData.store_id);
      if (!store) {
        throw new Error(`Tienda con ID ${productData.store_id} no encontrada`);
      }
    }

    // Crear producto con retry
    const newProduct = await withRetry(() => ProductModel.create(productData));

    console.log(`✅ Nuevo producto creado: ${newProduct.name} (ID: ${newProduct.id})`);
    return newProduct;
  } catch (error) {
    console.error('❌ Error en createNewProduct:', error);
    throw new Error(`No se pudo crear el producto: ${error.message}`);
  }
}

/**
 * Actualizar información de un producto
 * @param {number} productId - ID del producto
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>} Producto actualizado
 */
export async function updateProductInfo(productId, updates) {
  try {
    // Verificar que el producto existe
    const existingProduct = await ProductModel.getById(productId);
    if (!existingProduct) {
      throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    // No permitir cambiar el ID
    if (updates.id) {
      delete updates.id;
    }

    // Actualizar con retry
    const updatedProduct = await withRetry(() => 
      ProductModel.update(productId, updates)
    );

    console.log(`✅ Producto actualizado: ${productId}`);
    return updatedProduct;
  } catch (error) {
    console.error(`❌ Error en updateProductInfo(${productId}):`, error);
    throw new Error(`No se pudo actualizar el producto: ${error.message}`);
  }
}

/**
 * Eliminar un producto
 * @param {number} productId - ID del producto
 * @returns {Promise<Object>} Resultado de la operación
 */
export async function deleteProductById(productId) {
  try {
    // Verificar que el producto existe
    const existingProduct = await ProductModel.getById(productId);
    if (!existingProduct) {
      throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    // Eliminar con retry
    await withRetry(() => ProductModel.delete(productId));

    console.log(`✅ Producto eliminado: ${productId}`);
    return {
      success: true,
      message: `Producto ${existingProduct.name} eliminado correctamente`,
      deletedProductId: productId,
    };
  } catch (error) {
    console.error(`❌ Error en deleteProductById(${productId}):`, error);
    throw new Error(`No se pudo eliminar el producto: ${error.message}`);
  }
}

// =========================================
// OPERACIONES ESPECIALES
// =========================================

/**
 * Actualizar stock de un producto
 * @param {number} productId - ID del producto
 * @param {number} quantityChange - Cantidad a cambiar (+ o -)
 * @returns {Promise<Object>} Producto actualizado
 */
export async function updateProductStock(productId, quantityChange) {
  try {
    const updatedProduct = await withRetry(() => 
      ProductModel.updateStock(productId, quantityChange)
    );

    console.log(`✅ Stock actualizado: Producto ${productId}, nuevo stock: ${updatedProduct.stock}`);
    return updatedProduct;
  } catch (error) {
    console.error(`❌ Error en updateProductStock:`, error);
    throw new Error(`Error al actualizar stock: ${error.message}`);
  }
}

/**
 * Marcar/desmarcar producto como destacado
 * @param {number} productId - ID del producto
 * @param {boolean} isFeatured - Si es destacado
 * @returns {Promise<Object>} Producto actualizado
 */
export async function toggleProductFeatured(productId, isFeatured) {
  try {
    return await updateProductInfo(productId, { isFeatured });
  } catch (error) {
    console.error(`❌ Error en toggleProductFeatured:`, error);
    throw new Error(`Error al cambiar estado destacado: ${error.message}`);
  }
}

/**
 * Aplicar descuento a un producto
 * @param {number} productId - ID del producto
 * @param {number} discountPercent - Porcentaje de descuento (0-100)
 * @returns {Promise<Object>} Producto actualizado
 */
export async function applyProductDiscount(productId, discountPercent) {
  try {
    if (discountPercent < 0 || discountPercent > 100) {
      throw new Error('El descuento debe estar entre 0 y 100');
    }

    const product = await ProductModel.getById(productId);
    if (!product) {
      throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    // Calcular nuevo precio
    const discountedPrice = product.originalPrice * (1 - discountPercent / 100);

    return await ProductModel.update(productId, {
      price: parseFloat(discountedPrice.toFixed(2)),
      discount: discountPercent,
    });
  } catch (error) {
    console.error(`❌ Error en applyProductDiscount:`, error);
    throw new Error(`Error al aplicar descuento: ${error.message}`);
  }
}

/**
 * Obtener estadísticas de productos
 * @param {number} storeId - ID de tienda (opcional)
 * @returns {Promise<Object>} Estadísticas
 */
export async function getProductsStatistics(storeId = null) {
  try {
    const products = await withRetry(() => 
      ProductModel.getAll({ storeId })
    );

    const stats = {
      total: products.length,
      inStock: products.filter(p => p.stock > 0).length,
      outOfStock: products.filter(p => p.stock === 0).length,
      featured: products.filter(p => p.isFeatured).length,
      new: products.filter(p => p.isNew).length,
      averagePrice: products.reduce((sum, p) => sum + p.price, 0) / products.length || 0,
      totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
    };

    return stats;
  } catch (error) {
    console.error('❌ Error en getProductsStatistics:', error);
    throw new Error(`Error al obtener estadísticas: ${error.message}`);
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  fetchAll: fetchAllProducts,
  fetchWithDetails: fetchProductWithDetails,
  fetchByStore: fetchProductsByStore,
  fetchFeatured: fetchFeaturedProducts,
  search: searchProductsByTerm,
  create: createNewProduct,
  update: updateProductInfo,
  delete: deleteProductById,
  updateStock: updateProductStock,
  toggleFeatured: toggleProductFeatured,
  applyDiscount: applyProductDiscount,
  getStatistics: getProductsStatistics,
};
