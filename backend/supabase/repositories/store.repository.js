/**
 * =========================================
 * SERVICIO: TIENDA LIGERO
 * =========================================
 * 
 * Servicio optimizado para obtener solo la información básica de tienda
 * necesaria para el modal de productos (ID, nombre, logo)
 * 
 * @module backend/services/store.service
 */

import { supabaseAdmin } from '../config/supabase.client.config.js';

/**
 * Obtener información básica de tienda (ID, nombre, logo, redes sociales)
 * Optimizado para el modal de productos
 * 
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<Object|null>} Objeto con id, nombre, logo y redes sociales
 */
export async function getStoreBasicInfo(storeId) {
  try {
    // 1. Primero obtener la tienda (incluyendo redes sociales)
    const { data: tienda, error: tiendaError } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda, redes_sociales')
      .eq('id', storeId)
      .single();

    if (tiendaError) {
      console.error(`[storeService] Error al consultar tienda:`, tiendaError.message);
      return null;
    }

    if (!tienda) {
      return null;
    }

    // 2. Obtener imágenes de la tienda por separado
    const { data: imagenes, error: imagenesError } = await supabaseAdmin
      .from('imagen_tienda')
      .select('url_imagen, tipo_imagen, orden, activa')
      .eq('tienda_id', storeId)
      .eq('activa', true)
      .order('orden', { ascending: true });

    if (imagenesError) {
      console.error(`[storeService] Error al consultar imágenes:`, imagenesError.message);
    }

    const imagenesArray = imagenes || [];

    // Obtener el logo (primera imagen tipo 'logo' o primera imagen activa)
    const logo = imagenesArray.find(img => img.tipo_imagen === 'logo')?.url_imagen || 
                 imagenesArray[0]?.url_imagen || 
                 null;

    const result = {
      id: tienda.id,
      nombre: tienda.nombre_tienda,
      nombre_tienda: tienda.nombre_tienda,
      logo,
      redesSociales: tienda.redes_sociales || {}
    };

    return result;
  } catch (error) {
    console.error(`[storeService] Error inesperado:`, error.message);
    return null;
  }
}

export default {
  getStoreBasicInfo
};
