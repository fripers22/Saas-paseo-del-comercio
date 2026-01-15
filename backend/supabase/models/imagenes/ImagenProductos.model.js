/**
 * =========================================
 * MODELO DE DATOS: IMAGEN PRODUCTOS
 * =========================================
 */

import { supabaseClient } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'imagen_productos';

export const IMAGEN_PRODUCTOS_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  ID_PRODUCTO: 'id_producto',
  URL_IMAGEN: 'url_imagen',
  TIPO_IMAGEN: 'tipo_imagen',
  ORDEN: 'orden',
  ALT_TEXT: 'alt_text',
  ACTIVA: 'activa',
};

export async function getImagenesByProducto(productoId) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_PRODUCTOS_COLUMNS.ID_PRODUCTO, productoId)
      .order(IMAGEN_PRODUCTOS_COLUMNS.ORDEN, { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

export default {
  getByProducto: getImagenesByProducto,
};
