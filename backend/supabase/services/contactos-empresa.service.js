/**
 * =========================================
 * SERVICIO: CONTACTOS EMPRESA
 * =========================================
 * 
 * Servicios de negocio para la gestión de contactos de la empresa.
 * 
 * @module backend/services/contactos-empresa.service
 * @description Lógica de negocio para contactos de empresa
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import * as ContactoEmpresaModel from '../models/contacto-empresa/ContactoEmpresa.model.js';

// =========================================
// SERVICIOS DE CONSULTA
// =========================================

/**
 * Obtener todos los contactos de empresa
 * @param {Object} options - Opciones de filtrado
 * @param {number} options.limit - Límite de resultados
 * @returns {Promise<Array>} Array de contactos de empresa
 */
export async function getAllContactosEmpresa(options = {}) {
  console.log('\n🟩 [SERVICE] getAllContactosEmpresa - INICIO');
  console.log('🟩 [SERVICE] Opciones:', options);
  
  try {
    const { limit = null } = options;

    const filters = {};
    if (limit) {
      filters.limit = limit;
    }

    console.log('🟩 [SERVICE] Consultando modelo con filtros:', filters);
    const contactos = await ContactoEmpresaModel.getAllContactosEmpresa(filters);
    console.log('✅ [SERVICE] Contactos obtenidos desde DB:', contactos.length);
    
    contactos.forEach((c, idx) => {
      console.log(`  📋 Contacto ${idx + 1} (raw):`, {
        id: c.id,
        nombre: c.nombre,
        valor: c.valor,
        url_icono: c.url_icono
      });
    });

    // Mapear a formato más descriptivo
    const mapped = contactos.map(contacto => ({
      id: contacto.id,
      nombre: contacto.nombre,
      valor: contacto.valor,
      urlIcono: contacto.url_icono,
      createdAt: contacto.created_at,
    }));
    
    console.log('✅ [SERVICE] Contactos mapeados:', mapped.length);
    mapped.forEach((c, idx) => {
      console.log(`  📤 Contacto ${idx + 1} (mapped):`, {
        id: c.id,
        nombre: c.nombre,
        urlIcono: c.urlIcono || 'NO'
      });
    });
    console.log('🟩 [SERVICE] getAllContactosEmpresa - FIN\n');
    
    return mapped;
  } catch (error) {
    console.error('❌ Error en getAllContactosEmpresa:', error);
    throw error;
  }
}

/**
 * Obtener un contacto de empresa por ID
 * @param {number} id - ID del contacto
 * @returns {Promise<Object>} Contacto de empresa
 */
export async function getContactoEmpresaById(id) {
  try {
    const contacto = await ContactoEmpresaModel.getContactoEmpresaById(id);
    
    if (!contacto) {
      throw new Error(`Contacto empresa con ID ${id} no encontrado`);
    }

    return {
      id: contacto.id,
      nombre: contacto.nombre,
      valor: contacto.valor,
      urlIcono: contacto.url_icono,
      createdAt: contacto.created_at,
    };
  } catch (error) {
    console.error('❌ Error en getContactoEmpresaById:', error);
    throw error;
  }
}

/**
 * Crear un nuevo contacto de empresa
 * @param {Object} contactoData - Datos del contacto
 * @param {string} contactoData.nombre - Nombre del contacto (ej: "email", "phone", "address")
 * @param {string} contactoData.valor - Valor del contacto
 * @param {string} contactoData.urlIcono - URL del icono
 * @returns {Promise<Object>} Contacto creado
 */
export async function createContactoEmpresa(contactoData) {
  try {
    const nuevoContacto = await ContactoEmpresaModel.createContactoEmpresa({
      nombre: contactoData.nombre,
      valor: contactoData.valor,
      url_icono: contactoData.urlIcono,
    });

    return {
      id: nuevoContacto.id,
      nombre: nuevoContacto.nombre,
      valor: nuevoContacto.valor,
      urlIcono: nuevoContacto.url_icono,
      createdAt: nuevoContacto.created_at,
    };
  } catch (error) {
    console.error('❌ Error en createContactoEmpresa:', error);
    throw error;
  }
}

/**
 * Actualizar un contacto de empresa
 * @param {number} id - ID del contacto
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>} Contacto actualizado
 */
export async function updateContactoEmpresa(id, updates) {
  try {
    const datosActualizar = {};
    if (updates.nombre) datosActualizar.nombre = updates.nombre;
    if (updates.valor) datosActualizar.valor = updates.valor;
    if (updates.urlIcono) datosActualizar.url_icono = updates.urlIcono;

    const contactoActualizado = await ContactoEmpresaModel.updateContactoEmpresa(id, datosActualizar);

    return {
      id: contactoActualizado.id,
      nombre: contactoActualizado.nombre,
      valor: contactoActualizado.valor,
      urlIcono: contactoActualizado.url_icono,
      createdAt: contactoActualizado.created_at,
    };
  } catch (error) {
    console.error('❌ Error en updateContactoEmpresa:', error);
    throw error;
  }
}

/**
 * Eliminar un contacto de empresa
 * @param {number} id - ID del contacto
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export async function deleteContactoEmpresa(id) {
  try {
    await ContactoEmpresaModel.deleteContactoEmpresa(id);
    return true;
  } catch (error) {
    console.error('❌ Error en deleteContactoEmpresa:', error);
    throw error;
  }
}

// =========================================
// EXPORTACIÓN
// =========================================

export default {
  getAllContactosEmpresa,
  getContactoEmpresaById,
  createContactoEmpresa,
  updateContactoEmpresa,
  deleteContactoEmpresa,
};
