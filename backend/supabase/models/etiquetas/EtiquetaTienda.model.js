/**
 * =========================================
 * MODELO DE DATOS: ETIQUETA TIENDA
 * =========================================
 */

import { supabaseClient } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'etiqueta_tienda';

export const ETIQUETA_TIENDA_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  TIENDA_ID: 'tienda_id',
  NOMBRE: 'nombre',
  ICONO: 'icono',
  COLOR: 'color',
};

export async function getEtiquetasByTienda(tiendaId) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(ETIQUETA_TIENDA_COLUMNS.TIENDA_ID, tiendaId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

export default {
  getByTienda: getEtiquetasByTienda,
};
