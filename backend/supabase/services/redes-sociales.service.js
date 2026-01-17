/**
 * =========================================
 * SERVICIO: REDES SOCIALES
 * =========================================
 * 
 * Servicios de negocio para la gestión de redes sociales de la empresa.
 * 
 * @module backend/services/redes-sociales.service
 * @description Lógica de negocio para redes sociales
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import * as RedesSocialesModel from '../models/redes-sociales/RedesSociales.model.js';

// =========================================
// SERVICIOS DE CONSULTA
// =========================================

/**
 * Obtener todas las redes sociales
 * @param {Object} options - Opciones de filtrado
 * @param {number} options.limit - Límite de resultados
 * @returns {Promise<Array>} Array de redes sociales
 */
export async function getAllRedesSociales(options = {}) {
  console.log('\n🟪 [SERVICE] getAllRedesSociales - INICIO');
  console.log('🟪 [SERVICE] Opciones:', options);
  
  try {
    const { limit = null } = options;

    const filters = {};
    if (limit) {
      filters.limit = limit;
    }

    console.log('🟪 [SERVICE] Consultando modelo con filtros:', filters);
    const redesSociales = await RedesSocialesModel.getAllRedesSociales(filters);
    console.log('✅ [SERVICE] Redes sociales obtenidas desde DB:', redesSociales.length);
    
    redesSociales.forEach((r, idx) => {
      console.log(`  📋 Red Social ${idx + 1} (raw):`, {
        id: r.id,
        nombre: r.nombre,
        link_red: r.link_red,
        url_icono: r.url_icono
      });
    });

    // Mapear a formato más descriptivo
    const mapped = redesSociales.map(red => ({
      id: red.id,
      nombre: red.nombre,
      linkRed: red.link_red,
      urlIcono: red.url_icono,
      createdAt: red.created_at,
    }));
    
    console.log('✅ [SERVICE] Redes sociales mapeadas:', mapped.length);
    mapped.forEach((r, idx) => {
      console.log(`  📤 Red Social ${idx + 1} (mapped):`, {
        id: r.id,
        nombre: r.nombre,
        urlIcono: r.urlIcono || 'NO'
      });
    });
    console.log('🟪 [SERVICE] getAllRedesSociales - FIN\n');
    
    return mapped;
  } catch (error) {
    console.error('❌ Error en getAllRedesSociales:', error);
    throw error;
  }
}

/**
 * Obtener una red social por ID
 * @param {number} id - ID de la red social
 * @returns {Promise<Object>} Red social
 */
export async function getRedSocialById(id) {
  try {
    const redSocial = await RedesSocialesModel.getRedSocialById(id);
    
    if (!redSocial) {
      throw new Error(`Red social con ID ${id} no encontrada`);
    }

    return {
      id: redSocial.id,
      nombre: redSocial.nombre,
      linkRed: redSocial.link_red,
      urlIcono: redSocial.url_icono,
      createdAt: redSocial.created_at,
    };
  } catch (error) {
    console.error('❌ Error en getRedSocialById:', error);
    throw error;
  }
}

/**
 * Crear una nueva red social
 * @param {Object} redSocialData - Datos de la red social
 * @param {string} redSocialData.nombre - Nombre de la red social (ej: "Facebook", "Instagram")
 * @param {string} redSocialData.linkRed - URL de la red social
 * @param {string} redSocialData.urlIcono - URL del icono
 * @returns {Promise<Object>} Red social creada
 */
export async function createRedSocial(redSocialData) {
  try {
    const nuevaRedSocial = await RedesSocialesModel.createRedSocial({
      nombre: redSocialData.nombre,
      link_red: redSocialData.linkRed,
      url_icono: redSocialData.urlIcono,
    });

    return {
      id: nuevaRedSocial.id,
      nombre: nuevaRedSocial.nombre,
      linkRed: nuevaRedSocial.link_red,
      urlIcono: nuevaRedSocial.url_icono,
      createdAt: nuevaRedSocial.created_at,
    };
  } catch (error) {
    console.error('❌ Error en createRedSocial:', error);
    throw error;
  }
}

/**
 * Actualizar una red social
 * @param {number} id - ID de la red social
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>} Red social actualizada
 */
export async function updateRedSocial(id, updates) {
  try {
    const datosActualizar = {};
    if (updates.nombre) datosActualizar.nombre = updates.nombre;
    if (updates.linkRed) datosActualizar.link_red = updates.linkRed;
    if (updates.urlIcono) datosActualizar.url_icono = updates.urlIcono;

    const redSocialActualizada = await RedesSocialesModel.updateRedSocial(id, datosActualizar);

    return {
      id: redSocialActualizada.id,
      nombre: redSocialActualizada.nombre,
      linkRed: redSocialActualizada.link_red,
      urlIcono: redSocialActualizada.url_icono,
      createdAt: redSocialActualizada.created_at,
    };
  } catch (error) {
    console.error('❌ Error en updateRedSocial:', error);
    throw error;
  }
}

/**
 * Eliminar una red social
 * @param {number} id - ID de la red social
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export async function deleteRedSocial(id) {
  try {
    await RedesSocialesModel.deleteRedSocial(id);
    return true;
  } catch (error) {
    console.error('❌ Error en deleteRedSocial:', error);
    throw error;
  }
}

// =========================================
// EXPORTACIÓN
// =========================================

export default {
  getAllRedesSociales,
  getRedSocialById,
  createRedSocial,
  updateRedSocial,
  deleteRedSocial,
};
