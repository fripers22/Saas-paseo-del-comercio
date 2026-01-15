/**
 * =========================================
 * MODELO DE DATOS: PRODUCTO (PRODUCT)
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad Producto
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/Product.model
 * @description Modelo de datos para productos de tiendas
 * @author Comercio en Santander
 * @created 2026-01-14
 */

import { supabaseClient } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

/**
 * Nombre de la tabla en la base de datos
 */
export const TABLE_NAME = 'producto';

/**
 * Estructura de columnas de la tabla producto (estructura real de Supabase)
 */
export const PRODUCT_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  FECHA_ACTUALIZACION: 'fecha_actualizacion',
  TIENDA_ID: 'tienda_id',
  CATEGORIA_ID: 'categoria_id',
  NOMBRE: 'nombre',
  DESCRIPCION: 'descripcion',
  PRECIO_BASE: 'precio_base',
  CANTIDAD: 'cantidad',
  CALIFICACION_PROMEDIO: 'calificacion_promedio',
  TOTAL_VALORACION: 'total_valoracion',
  ESTADO_PRODUCTO: 'estado_producto',
};

/**
 * Categorías válidas para productos
 */
export const PRODUCT_CATEGORIES = {
  TECHNOLOGY: 'technology',
  AUTOMOTIVE: 'automotive',
  FASHION: 'fashion',
  FOOD: 'food',
  TOYS: 'toys',
  BEAUTY: 'beauty',
  SPORTS: 'sports',
  HOME: 'home',
  HEALTH: 'health',
  SERVICES: 'services',
};

// =========================================
// CLASE DEL MODELO
// =========================================

/**
 * Clase Product - Modelo de datos para productos
 */
export class ProductModel {
  /**
   * Constructor del modelo Product
   * @param {Object} data - Datos del producto
   */
  constructor(data = {}) {
    this.id = data.id || null;
    this.store_id = data.store_id || data.storeId || null;
    this.name = data.name || '';
    this.description = data.description || '';
    this.price = data.price || 0;
    this.originalPrice = data.originalPrice || data.price || 0;
    this.discount = data.discount || 0;
    this.image = data.image || null;
    this.category = data.category || PRODUCT_CATEGORIES.TECHNOLOGY;
    this.subcategory = data.subcategory || '';
    this.rating = data.rating || 5.0;
    this.reviewCount = data.reviewCount || 0;
    this.stock = data.stock || 0;
    this.isFeatured = data.isFeatured || false;
    this.isNew = data.isNew || false;
    this.created_at = data.created_at || null;
    this.updated_at = data.updated_at || null;
  }

  /**
   * Valida los datos del producto
   * @returns {Object} { valid: boolean, errors: string[] }
   */
  validate() {
    const errors = [];

    if (!this.name || this.name.trim().length < 3) {
      errors.push('El nombre debe tener al menos 3 caracteres');
    }

    if (!this.store_id) {
      errors.push('El producto debe pertenecer a una tienda (store_id requerido)');
    }

    if (this.price < 0) {
      errors.push('El precio no puede ser negativo');
    }

    if (this.discount < 0 || this.discount > 100) {
      errors.push('El descuento debe estar entre 0 y 100');
    }

    if (this.rating < 0 || this.rating > 5) {
      errors.push('La calificación debe estar entre 0 y 5');
    }

    if (this.stock < 0) {
      errors.push('El stock no puede ser negativo');
    }

    if (!Object.values(PRODUCT_CATEGORIES).includes(this.category)) {
      errors.push('Categoría inválida');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Calcula el precio final con descuento
   * @returns {number}
   */
  getFinalPrice() {
    if (this.discount > 0) {
      return this.price * (1 - this.discount / 100);
    }
    return this.price;
  }

  /**
   * Verifica si el producto está disponible
   * @returns {boolean}
   */
  isAvailable() {
    return this.stock > 0;
  }

  /**
   * Convierte el modelo a objeto plano para insertar en DB
   * @returns {Object}
   */
  toJSON() {
    return {
      store_id: this.store_id,
      name: this.name,
      description: this.description,
      price: this.price,
      originalPrice: this.originalPrice,
      discount: this.discount,
      image: this.image,
      category: this.category,
      subcategory: this.subcategory,
      rating: this.rating,
      reviewCount: this.reviewCount,
      stock: this.stock,
      isFeatured: this.isFeatured,
      isNew: this.isNew,
    };
  }
}

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todos los productos
 * @param {Object} filters - Filtros opcionales
 * @returns {Promise<Array>} Lista de productos
 */
export async function getAllProducts(filters = {}) {
  try {
    let query = supabaseClient.from(TABLE_NAME).select('*');

    // Aplicar filtros según las columnas reales
    if (filters.tienda_id) {
      query = query.eq(PRODUCT_COLUMNS.TIENDA_ID, filters.tienda_id);
    }

    if (filters.categoria_id) {
      query = query.eq(PRODUCT_COLUMNS.CATEGORIA_ID, filters.categoria_id);
    }

    if (filters.estado_producto) {
      query = query.eq(PRODUCT_COLUMNS.ESTADO_PRODUCTO, filters.estado_producto);
    }

    if (filters.minPrecio) {
      query = query.gte(PRODUCT_COLUMNS.PRECIO_BASE, filters.minPrecio);
    }

    if (filters.maxPrecio) {
      query = query.lte(PRODUCT_COLUMNS.PRECIO_BASE, filters.maxPrecio);
    }

    if (filters.enStock) {
      query = query.gt(PRODUCT_COLUMNS.CANTIDAD, 0);
    }

    // Ordenar
    const orderBy = filters.orderBy || PRODUCT_COLUMNS.NOMBRE;
    const orderDirection = filters.orderDirection || 'asc';
    query = query.order(orderBy, { ascending: orderDirection === 'asc' });

    // Paginación
    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    if (filters.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener productos:', error);
    throw error;
  }
}

/**
 * Obtener un producto por ID
 * @param {number} productId - ID del producto
 * @returns {Promise<Object|null>} Datos del producto
 */
export async function getProductById(productId) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(PRODUCT_COLUMNS.ID, productId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error(`❌ Error al obtener producto ${productId}:`, error);
    return null;
  }
}

/**
 * Obtener productos de una tienda específica
 * @param {number} storeId - ID de la tienda
 * @param {Object} options - Opciones adicionales
 * @returns {Promise<Array>} Productos de la tienda
 */
export async function getProductsByStore(storeId, options = {}) {
  try {
    return await getAllProducts({
      storeId,
      ...options,
    });
  } catch (error) {
    console.error(`❌ Error al obtener productos de tienda ${storeId}:`, error);
    throw error;
  }
}

/**
 * Obtener productos destacados de una tienda
 * @param {number} storeId - ID de la tienda
 * @param {number} limit - Cantidad de productos
 * @returns {Promise<Array>} Productos destacados
 */
export async function getFeaturedProducts(storeId, limit = 8) {
  try {
    return await getAllProducts({
      storeId,
      isFeatured: true,
      limit,
    });
  } catch (error) {
    console.error(`❌ Error al obtener productos destacados:`, error);
    throw error;
  }
}

/**
 * Crear un nuevo producto
 * @param {Object} productData - Datos del producto
 * @returns {Promise<Object>} Producto creado
 */
export async function createProduct(productData) {
  try {
    const product = new ProductModel(productData);
    const validation = product.validate();

    if (!validation.valid) {
      throw new Error(`Validación fallida: ${validation.errors.join(', ')}`);
    }

    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .insert([product.toJSON()])
      .select()
      .single();

    if (error) throw error;
    console.log('✅ Producto creado:', data.id);
    return data;
  } catch (error) {
    console.error('❌ Error al crear producto:', error);
    throw error;
  }
}

/**
 * Actualizar un producto existente
 * @param {number} productId - ID del producto
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>} Producto actualizado
 */
export async function updateProduct(productId, updates) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq(PRODUCT_COLUMNS.ID, productId)
      .select()
      .single();

    if (error) throw error;
    console.log('✅ Producto actualizado:', productId);
    return data;
  } catch (error) {
    console.error(`❌ Error al actualizar producto ${productId}:`, error);
    throw error;
  }
}

/**
 * Eliminar un producto
 * @param {number} productId - ID del producto
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export async function deleteProduct(productId) {
  try {
    const { error } = await supabaseClient
      .from(TABLE_NAME)
      .delete()
      .eq(PRODUCT_COLUMNS.ID, productId);

    if (error) throw error;
    console.log('✅ Producto eliminado:', productId);
    return true;
  } catch (error) {
    console.error(`❌ Error al eliminar producto ${productId}:`, error);
    throw error;
  }
}

/**
 * Buscar productos por nombre
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Promise<Array>} Productos encontrados
 */
export async function searchProducts(searchTerm) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al buscar productos:', error);
    throw error;
  }
}

/**
 * Actualizar stock de un producto
 * @param {number} productId - ID del producto
 * @param {number} quantity - Cantidad a sumar (negativo para restar)
 * @returns {Promise<Object>} Producto actualizado
 */
export async function updateStock(productId, quantity) {
  try {
    const product = await getProductById(productId);
    
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    const newStock = product.stock + quantity;

    if (newStock < 0) {
      throw new Error('Stock insuficiente');
    }

    return await updateProduct(productId, { stock: newStock });
  } catch (error) {
    console.error(`❌ Error al actualizar stock:`, error);
    throw error;
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  TABLE_NAME,
  COLUMNS: PRODUCT_COLUMNS,
  CATEGORIES: PRODUCT_CATEGORIES,
  Model: ProductModel,
  getAll: getAllProducts,
  getById: getProductById,
  getByStore: getProductsByStore,
  getFeatured: getFeaturedProducts,
  create: createProduct,
  update: updateProduct,
  delete: deleteProduct,
  search: searchProducts,
  updateStock,
};
