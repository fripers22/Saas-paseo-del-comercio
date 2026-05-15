/**
 * =========================================
 * MODELO DE DATOS: IMAGEN PLAZOLETA
 * =========================================
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'imagen_plazoleta';

export const IMAGEN_PLAZOLETA_COLUMNS = {
  ID: 'id',
  FECHA_SUBIDA: 'fecha_subida',
  ID_UBICACION: 'id_ubicacion',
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

export async function getImagenesByPlazoleta(plazoletaId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_PLAZOLETA_COLUMNS.ID_UBICACION, plazoletaId);

    if (error) {
      console.error(`  ❌ [MODEL] Error en query para plazoleta ${plazoletaId}:`, error);
      throw error;
    }
    if (!data) {
      console.error(`  ❌ [MODEL] No se obtuvieron imágenes para plazoleta ${plazoletaId}`);
      throw new Error('No se obtuvieron imágenes para la plazoleta');
    }
    return data;
  } catch (error) {
    console.error(`❌ [MODEL] Error general en getImagenesByPlazoleta para plazoleta ${plazoletaId}:`, error);
    throw error;
  }
}

export default {
  getByPlazoleta: getImagenesByPlazoleta,
};
