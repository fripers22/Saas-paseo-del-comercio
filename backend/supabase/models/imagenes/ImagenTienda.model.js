/**
 * =========================================
 * MODELO DE DATOS: IMAGEN TIENDA
 * =========================================
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'imagen_tienda';

export const IMAGEN_TIENDA_COLUMNS = {
  ID_IMAGEN: 'id_imagen',
  FECHA_SUBIDA: 'fecha_subida',
  TIENDA_ID: 'tienda_id',
  URL_IMAGEN: 'url_imagen',
  URL_THUMB: 'url_thumb',
  URL_MEDIUM: 'url_medium',
  URL_LARGE: 'url_large',
  VARIANTES: 'variantes',
  TIPO_IMAGEN: 'tipo_imagen',
  ORDEN: 'orden',
  ALT_TEXT: 'alt_text',
  ACTIVA: 'activa',
};

export async function getImagenesByTienda(tiendaId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_TIENDA_COLUMNS.TIENDA_ID, tiendaId)
      .order(IMAGEN_TIENDA_COLUMNS.ORDEN, { ascending: true });

    if (error) {
      throw error;
    }
    
    return data || [];
  } catch (error) {
    console.error('❌ Error en getImagenesByTienda:', error);
    throw error;
  }
}

export async function createImagenTienda(imagenData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert([imagenData])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear imagen de tienda:', error);
    throw error;
  }
}

export default {
  getByTienda: getImagenesByTienda,
  create: createImagenTienda,
};
