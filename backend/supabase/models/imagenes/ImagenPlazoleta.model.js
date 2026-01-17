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
  TIPO_IMAGEN: 'tipo_imagen',
  ORDEN: 'orden',
  ALT_TEXT: 'alt_text',
  ACTIVA: 'activa',
};

export async function getImagenesByPlazoleta(plazoletaId) {
  console.log(`  🔶 [MODEL] getImagenesByPlazoleta - plazoletaId: ${plazoletaId}`);
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_PLAZOLETA_COLUMNS.ID_UBICACION, plazoletaId);

    if (error) {
      console.error(`  ❌ [MODEL] Error en query para plazoleta ${plazoletaId}:`, error);
      throw error;
    }
    
    console.log(`  ✅ [MODEL] Imágenes obtenidas para plazoleta ${plazoletaId}:`, data?.length || 0);
    if (data && data.length > 0) {
      data.forEach((img, idx) => {
        console.log(`    🖼️ Img ${idx + 1}:`, {
          id: img.id,
          tipo_imagen: img.tipo_imagen,
          url_imagen: img.url_imagen,
          activa: img.activa,
          orden: img.orden
        });
      });
    }
    
    return data || [];
  } catch (error) {
    console.error('❌ [MODEL] Error:', error);
    throw error;
  }
}

export default {
  getByPlazoleta: getImagenesByPlazoleta,
};
