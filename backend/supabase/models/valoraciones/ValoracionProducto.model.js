/**
 * =========================================
 * MODELO DE DATOS: VALORACIÓN PRODUCTO
 * =========================================
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'valoracion_producto';

export const VALORACION_PRODUCTO_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  PRODUCTO_ID: 'producto_id',
  USUARIO_ID: 'usuario_id',
  CALIFICACION: 'calificacion',
  COMENTARIO: 'comentario',
  ESTADO_VALORACION: 'estado_valoracion',
};

// Estados válidos para valoraciones
export const ESTADO_VALORACION = {
  PUBLICADO: 'publicado',
  REPORTADO: 'reportado',
  ELIMINADO: 'eliminado'
};

export async function getValoracionesByProducto(productoId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(VALORACION_PRODUCTO_COLUMNS.PRODUCTO_ID, productoId)
      .order(VALORACION_PRODUCTO_COLUMNS.FECHA_CREACION, { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

export async function createValoracion(data) {
  try {
    const { data: result, error } = await supabaseClient
      .from(TABLE_NAME)
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return result;
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

export default {
  getByProducto: getValoracionesByProducto,
  create: createValoracion,
};
