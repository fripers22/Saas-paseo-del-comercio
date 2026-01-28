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
  // Campos de estadísticas (agregados 2026-01-25)
  TOTAL_CLICKS_WHATSAPP: 'total_clicks_whatsapp',
  TOTAL_COMPARTIDOS: 'total_compartidos',
  TOTAL_CLICKS_INSTAGRAM: 'total_clicks_instagram',
  TOTAL_CLICKS_FACEBOOK: 'total_clicks_facebook',
  TOTAL_VISUALIZACIONES: 'total_visualizaciones',
  FECHA_ULTIMA_INTERACCION: 'fecha_ultima_interaccion',
};

/**
 * Estados válidos para productos (según enum en BD)
 */
export const PRODUCT_ESTADOS = {
  PUBLICADO: 'publicado',
  AGOTADO: 'agotado',
  ELIMINADO: 'eliminado',
  INACTIVO: 'inactivo',
};

// =========================================
// CLASE DEL MODELO
// =========================================

/**
 * Clase Product - Modelo de datos para productos
 * Alineado 100% con la estructura de Supabase
 */
export class ProductModel {
  /**
   * Constructor del modelo Product
   * @param {Object} data - Datos del producto
   */
  constructor(data = {}) {
    // Campos obligatorios de la BD
    this.id = data.id || null;
    this.fecha_creacion = data.fecha_creacion || null;
    this.fecha_actualizacion = data.fecha_actualizacion || null;
    this.tienda_id = data.tienda_id || data.store_id || null; // Soporta ambos nombres
    this.categoria_id = data.categoria_id || data.category_id || null;
    this.nombre = data.nombre || data.name || '';
    this.descripcion = data.descripcion || data.description || '';
    this.precio_base = data.precio_base || data.price || 0;
    this.cantidad = data.cantidad || data.stock || 0;
    this.calificacion_promedio = data.calificacion_promedio || data.rating || 0;
    this.total_valoracion = data.total_valoracion || data.reviewCount || 0;
    this.estado_producto = data.estado_producto || data.status || 'publicado';
    
    // Campos de estadísticas (agregados 2026-01-25)
    this.total_clicks_whatsapp = data.total_clicks_whatsapp || 0;
    this.total_compartidos = data.total_compartidos || 0;
    this.total_clicks_instagram = data.total_clicks_instagram || 0;
    this.total_clicks_facebook = data.total_clicks_facebook || 0;
    this.total_visualizaciones = data.total_visualizaciones || 0;
    this.fecha_ultima_interaccion = data.fecha_ultima_interaccion || null;
  }

  /**
   * Valida los datos del producto
   * @returns {Object} { valid: boolean, errors: string[] }
   */
  validate() {
    const errors = [];

    if (!this.nombre || this.nombre.trim().length < 3) {
      errors.push('El nombre debe tener al menos 3 caracteres');
    }

    if (!this.tienda_id) {
      errors.push('El producto debe pertenecer a una tienda (tienda_id requerido)');
    }

    if (!this.categoria_id) {
      errors.push('El producto debe tener una categoría (categoria_id requerido)');
    }

    if (this.precio_base < 0) {
      errors.push('El precio no puede ser negativo');
    }

    if (this.calificacion_promedio < 0 || this.calificacion_promedio > 5) {
      errors.push('La calificación debe estar entre 0 y 5');
    }

    if (this.cantidad < 0) {
      errors.push('La cantidad no puede ser negativa');
    }

    const estadosValidos = ['publicado', 'agotado', 'eliminado', 'inactivo'];
    if (!estadosValidos.includes(this.estado_producto)) {
      errors.push('Estado de producto inválido');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Verifica si el producto está disponible
   * @returns {boolean}
   */
  isAvailable() {
    return this.cantidad > 0 && this.estado_producto === 'publicado';
  }

  /**
   * Convierte el modelo a objeto plano para insertar en DB
   * @returns {Object}
   */
  toJSON() {
    const json = {
      tienda_id: this.tienda_id,
      categoria_id: this.categoria_id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      precio_base: this.precio_base,
      cantidad: this.cantidad,
      calificacion_promedio: this.calificacion_promedio,
      total_valoracion: this.total_valoracion,
      estado_producto: this.estado_producto,
    };

    // Solo incluir id si existe (para updates)
    if (this.id) {
      json.id = this.id;
    }

    return json;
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
      .update({ 
        ...updates, 
        [PRODUCT_COLUMNS.FECHA_ACTUALIZACION]: new Date().toISOString() 
      })
      .eq(PRODUCT_COLUMNS.ID, productId)
      .select()
      .single();

    if (error) throw error;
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
    return true;
  } catch (error) {
    console.error(`❌ Error al eliminar producto ${productId}:`, error);
    throw error;
  }
}

/**
 * Buscar productos por nombre o descripción
 * @param {string} searchTerm - Término de búsqueda
 * @param {Object} filters - Filtros adicionales
 * @returns {Promise<Array>} Productos encontrados
 */
export async function searchProducts(searchTerm, filters = {}) {
  try {
    let query = supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .or(`${PRODUCT_COLUMNS.NOMBRE}.ilike.%${searchTerm}%,${PRODUCT_COLUMNS.DESCRIPCION}.ilike.%${searchTerm}%`);

    // Filtros adicionales
    if (filters.tienda_id) {
      query = query.eq(PRODUCT_COLUMNS.TIENDA_ID, filters.tienda_id);
    }

    if (filters.categoria_id) {
      query = query.eq(PRODUCT_COLUMNS.CATEGORIA_ID, filters.categoria_id);
    }

    if (filters.estado_producto) {
      query = query.eq(PRODUCT_COLUMNS.ESTADO_PRODUCTO, filters.estado_producto);
    }

    const { data, error } = await query;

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

    const newStock = product[PRODUCT_COLUMNS.CANTIDAD] + quantity;

    if (newStock < 0) {
      throw new Error('Stock insuficiente');
    }

    return await updateProduct(productId, { 
      [PRODUCT_COLUMNS.CANTIDAD]: newStock 
    });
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
  ESTADOS: PRODUCT_ESTADOS,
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
