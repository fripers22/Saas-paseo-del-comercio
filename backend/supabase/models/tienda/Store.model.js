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

import { supabaseAdmin } from '../../config/supabase.client.config.js';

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
  ORGANIZACION_ID: 'organizacion_id',
  REDES_SOCIALES: 'redes_sociales',
  EMAIL_CONTACTO: 'email_contacto',
  TELEFONO_CONTACTO: 'telefono_contacto',
  DIRECCION: 'direccion',
  FECHA_CREACION: 'fecha_creacion',
  // Campos de estadísticas (agregados 2026-01-25)
  TOTAL_VISITAS: 'total_visitas',
  TOTAL_CONTACTOS_WHATSAPP: 'total_contactos_whatsapp',
  FECHA_ULTIMA_VISITA: 'fecha_ultima_visita',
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
    this.organizacion_id = data.organizacion_id || null;
    this.redes_sociales = data.redes_sociales || null;
    this.email_contacto = data.email_contacto || null;
    this.telefono_contacto = data.telefono_contacto || null;
    this.direccion = data.direccion || null;
    this.fecha_creacion = data.fecha_creacion || null;
    
    // Campos de estadísticas (agregados 2026-01-25)
    this.total_visitas = data.total_visitas || 0;
    this.total_contactos_whatsapp = data.total_contactos_whatsapp || 0;
    this.fecha_ultima_visita = data.fecha_ultima_visita || null;
  }

  /**
   * Valida los datos de la tienda
   * @returns {Object} { valid: boolean, errors: string[] }
   */
  validate() {
    const errors = [];

    if (!this.nombre_tienda || this.nombre_tienda.trim().length < 3) {
      errors.push('El nombre debe tener al menos 3 caracteres');
    }

    if (this.email_contacto && !this.isValidEmail(this.email_contacto)) {
      errors.push('Email inválido');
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
      nombre_tienda: this.nombre_tienda,
      descripcion: this.descripcion,
      id_propietario: this.id_propietario,
      organizacion_id: this.organizacion_id,
      redes_sociales: this.redes_sociales,
      email_contacto: this.email_contacto,
      telefono_contacto: this.telefono_contacto,
      direccion: this.direccion,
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
    let query = supabaseAdmin.from(TABLE_NAME).select('*');

    // Aplicar filtros según las columnas reales
    if (filters.id_propietario) {
      query = query.eq(STORE_COLUMNS.ID_PROPIETARIO, filters.id_propietario);
    }

    if (filters.organizacion_id) {
      query = query.eq(STORE_COLUMNS.ORGANIZACION_ID, filters.organizacion_id);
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
    const { data, error } = await supabaseAdmin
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

    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert([store.toJSON()])
      .select()
      .single();

    if (error) throw error;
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
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update(updates)
      .eq(STORE_COLUMNS.ID, storeId)
      .select()
      .single();

    if (error) throw error;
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
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(STORE_COLUMNS.ID, storeId);

    if (error) throw error;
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
    const { data, error } = await supabaseAdmin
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

/**
 * Obtener tiendas por ID de propietario
 * @param {number} propietarioId - ID del propietario (usuario)
 * @returns {Promise<Array>} Tiendas del propietario
 */
export async function getStoresByPropietario(propietarioId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(STORE_COLUMNS.ID_PROPIETARIO, propietarioId)
      .order(STORE_COLUMNS.FECHA_CREACION, { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error(`❌ Error al obtener tiendas del propietario ${propietarioId}:`, error);
    throw error;
  }
}

/**
 * Contar tiendas por propietario
 * @param {number} propietarioId - ID del propietario (usuario)
 * @returns {Promise<number>} Cantidad de tiendas
 */
export async function countStoresByPropietario(propietarioId) {
  try {
    const { count, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*', { count: 'exact', head: true })
      .eq(STORE_COLUMNS.ID_PROPIETARIO, propietarioId);

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error(`❌ Error al contar tiendas del propietario ${propietarioId}:`, error);
    throw error;
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  TABLE_NAME,
  COLUMNS: STORE_COLUMNS,
  Model: StoreModel,
  getAll: getAllStores,
  getById: getStoreById,
  getByPropietario: getStoresByPropietario,
  countByPropietario: countStoresByPropietario,
  create: createStore,
  update: updateStore,
  delete: deleteStore,
  search: searchStores,
};
