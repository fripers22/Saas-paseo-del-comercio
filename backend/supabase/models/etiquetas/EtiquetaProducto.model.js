/**
 * =========================================
 * MODELO DE DATOS: ETIQUETA PRODUCTO
 * =========================================
 */

import { supabaseClient } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'etiqueta_producto';

export const ETIQUETA_PRODUCTO_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  PRODUCTO_ID: 'producto_id',
  NOMBRE: 'nombre',
  ICONO: 'icono',
  COLOR: 'color',
};

export async function getEtiquetasByProducto(productoId) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(ETIQUETA_PRODUCTO_COLUMNS.PRODUCTO_ID, productoId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

export default {
  getByProducto: getEtiquetasByProducto,
};
