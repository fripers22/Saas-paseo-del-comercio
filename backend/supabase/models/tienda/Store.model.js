/**
 * =========================================
 * MODELO DE DATOS: TIENDA (STORE)
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad Tienda
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/Store.model
 * @description Modelo de datos para tiendas del comercio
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
export const TABLE_NAME = 'tienda';

/**
 * Estructura de columnas de la tabla tienda (estructura real de Supabase)
 */
export const STORE_COLUMNS = {
  ID: 'id',
  NOMBRE_TIENDA: 'nombre_tienda',
  DESCRIPCION: 'descripcion',
  ID_PROPIETARIO: 'id_propietario',
  ID_UBICACION: 'id_ubicacion',
  REDES_SOCIALES: 'redes_sociales',
  FECHA_CREACION: 'fecha_creacion',
};

/**
 * Categorías válidas para tiendas
 */
export const STORE_CATEGORIES = {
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
 * Clase Store - Modelo de datos para tiendas
 */
export class StoreModel {
  /**
   * Constructor del modelo Store
   * @param {Object} data - Datos de la tienda
   */
  constructor(data = {}) {
    this.id = data.id || null;
    this.nombre_tienda = data.nombre_tienda || '';
    this.descripcion = data.descripcion || '';
    this.id_propietario = data.id_propietario || null;
    this.id_ubicacion = data.id_ubicacion || null;
    this.redes_sociales = data.redes_sociales || null;
    this.fecha_creacion = data.fecha_creacion || null;
  }

  /**
   * Valida los datos de la tienda
   * @returns {Object} { valid: boolean, errors: string[] }
   */
  validate() {
    const errors = [];

    if (!this.name || this.name.trim().length < 3) {
      errors.push('El nombre debe tener al menos 3 caracteres');
    }

    if (!Object.values(STORE_CATEGORIES).includes(this.category)) {
      errors.push('Categoría inválida');
    }

    if (this.email && !this.isValidEmail(this.email)) {
      errors.push('Email inválido');
    }

    if (this.rating < 0 || this.rating > 5) {
      errors.push('La calificación debe estar entre 0 y 5');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Valida formato de email
   * @param {string} email 
   * @returns {boolean}
   */
  isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  /**
   * Convierte el modelo a objeto plano para insertar en DB
   * @returns {Object}
   */
  toJSON() {
    return {
      name: this.name,
      description: this.description,
      category: this.category,
      image: this.image,
      logo: this.logo,
      location: this.location,
      phone: this.phone,
      email: this.email,
      website: this.website,
      socialMedia: this.socialMedia,
      rating: this.rating,
      reviewCount: this.reviewCount,
      businessDays: this.businessDays,
      facadeImage: this.facadeImage,
      facadeImageMobile: this.facadeImageMobile,
    };
  }
}

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todas las tiendas
 * @param {Object} filters - Filtros opcionales
 * @returns {Promise<Array>} Lista de tiendas
 */
export async function getAllStores(filters = {}) {
  try {
    let query = supabaseClient.from(TABLE_NAME).select('*');

    // Aplicar filtros según las columnas reales
    if (filters.id_propietario) {
      query = query.eq(STORE_COLUMNS.ID_PROPIETARIO, filters.id_propietario);
    }

    if (filters.id_ubicacion) {
      query = query.eq(STORE_COLUMNS.ID_UBICACION, filters.id_ubicacion);
    }

    // Ordenar
    const orderBy = filters.orderBy || STORE_COLUMNS.NOMBRE_TIENDA;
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
    console.error('❌ Error al obtener tiendas:', error);
    throw error;
  }
}

/**
 * Obtener una tienda por ID
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<Object|null>} Datos de la tienda
 */
export async function getStoreById(storeId) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(STORE_COLUMNS.ID, storeId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error(`❌ Error al obtener tienda ${storeId}:`, error);
    return null;
  }
}

/**
 * Crear una nueva tienda
 * @param {Object} storeData - Datos de la tienda
 * @returns {Promise<Object>} Tienda creada
 */
export async function createStore(storeData) {
  try {
    const store = new StoreModel(storeData);
    const validation = store.validate();

    if (!validation.valid) {
      throw new Error(`Validación fallida: ${validation.errors.join(', ')}`);
    }

    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .insert([store.toJSON()])
      .select()
      .single();

    if (error) throw error;
    console.log('✅ Tienda creada:', data.id);
    return data;
  } catch (error) {
    console.error('❌ Error al crear tienda:', error);
    throw error;
  }
}

/**
 * Actualizar una tienda existente
 * @param {number} storeId - ID de la tienda
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>} Tienda actualizada
 */
export async function updateStore(storeId, updates) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq(STORE_COLUMNS.ID, storeId)
      .select()
      .single();

    if (error) throw error;
    console.log('✅ Tienda actualizada:', storeId);
    return data;
  } catch (error) {
    console.error(`❌ Error al actualizar tienda ${storeId}:`, error);
    throw error;
  }
}

/**
 * Eliminar una tienda
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export async function deleteStore(storeId) {
  try {
    const { error } = await supabaseClient
      .from(TABLE_NAME)
      .delete()
      .eq(STORE_COLUMNS.ID, storeId);

    if (error) throw error;
    console.log('✅ Tienda eliminada:', storeId);
    return true;
  } catch (error) {
    console.error(`❌ Error al eliminar tienda ${storeId}:`, error);
    throw error;
  }
}

/**
 * Buscar tiendas por nombre
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Promise<Array>} Tiendas encontradas
 */
export async function searchStores(searchTerm) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .ilike(STORE_COLUMNS.NAME, `%${searchTerm}%`);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al buscar tiendas:', error);
    throw error;
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  TABLE_NAME,
  COLUMNS: STORE_COLUMNS,
  CATEGORIES: STORE_CATEGORIES,
  Model: StoreModel,
  getAll: getAllStores,
  getById: getStoreById,
  create: createStore,
  update: updateStore,
  delete: deleteStore,
  search: searchStores,
};
