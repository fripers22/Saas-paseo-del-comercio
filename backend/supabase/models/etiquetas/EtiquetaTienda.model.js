/**
 * =========================================
 * MODELO DE DATOS: ETIQUETA TIENDA
 * =========================================
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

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
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(ETIQUETA_TIENDA_COLUMNS.TIENDA_ID, tiendaId);

    if (error) {
      throw error;
    }
    
    return data || [];
  } catch (error) {
    console.error('❌ Error en getEtiquetasByTienda:', error);
    throw error;
  }
}

export async function createEtiquetaTienda(etiquetaData) {
  try {
    console.log('📥 Datos recibidos en modelo EtiquetaTienda:', etiquetaData);
    
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert([etiquetaData])
      .select()
      .single();

    if (error) {
      console.error('❌ Error de Supabase al insertar etiqueta:', error);
      throw error;
    }
    
    console.log('✅ Etiqueta insertada en BD:', data);
    return data;
  } catch (error) {
    console.error('❌ Error al crear etiqueta de tienda:', error);
    throw error;
  }
}

export default {
  getByTienda: getEtiquetasByTienda,
  create: createEtiquetaTienda,
};
