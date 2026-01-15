/**
 * =========================================
 * MODELO DE DATOS: CARACTERÍSTICAS
 * =========================================
 * 
 * Define la estructura y operaciones para características de productos
 * 
 * @module backend/models/Caracteristicas.model
 * @description Modelo de datos para características de productos
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { supabaseClient } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'caracteristicas';

export const CARACTERISTICAS_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  PRODUCTO_ID: 'producto_id',
  NOMBRE: 'nombre',
  VALOR: 'valor',
  UNIDAD: 'unidad',
};

/**
 * Obtener características de un producto
 */
export async function getCaracteristicasByProducto(productoId) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(CARACTERISTICAS_COLUMNS.PRODUCTO_ID, productoId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener características:', error);
    throw error;
  }
}

/**
 * Crear característica
 */
export async function createCaracteristica(data) {
  try {
    const { data: result, error } = await supabaseClient
      .from(TABLE_NAME)
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return result;
  } catch (error) {
    console.error('❌ Error al crear característica:', error);
    throw error;
  }
}

export default {
  getByProducto: getCaracteristicasByProducto,
  create: createCaracteristica,
};
