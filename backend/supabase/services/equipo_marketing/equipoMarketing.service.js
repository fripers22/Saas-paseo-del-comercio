/**
 * =========================================
 * SERVICIO: EQUIPO MARKETING
 * =========================================
 *
 * Servicio para gestionar equipo de marketing
 * Funciona como capa intermedia entre API y modelos
 *
 * @module backend/services/equipo_marketing/equipoMarketing.service
 * @author Comercio en Santander
 * @created 2026-03-12
 */

import {
  getAllMiembros,
  getMiembroById,
  createMiembro,
  updateMiembro,
  deleteMiembro,
} from '../../models/equipo_marketing/EquipoMarketing.model.js';

import {
  getConfig,
  getConfigById,
  updateConfig,
  createConfig,
} from '../../models/equipo_marketing/EquipoMarketingConfig.model.js';

// ========================================
// SERVICIOS DE MIEMBROS
// ========================================

/**
 * Obtener todos los miembros del equipo de marketing
 * @param {Object} filters - Filtros opcionales
 * @returns {Promise<Array>} Lista de miembros
 */
export async function obtenerMiembrosEquipo(filters = {}) {
  try {
    const miembros = await getAllMiembros(filters);
    return miembros;
  } catch (error) {
    throw new Error('No fue posible obtener los miembros del equipo de marketing');
  }
}

/**
 * Obtener un miembro específico
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<Object>} Miembro
 */
export async function obtenerMiembro(miembroId) {
  try {
    const miembro = await getMiembroById(miembroId);
    if (!miembro) {
      throw new Error('Miembro no encontrado');
    }
    return miembro;
  } catch (error) {
    throw error;
  }
}

/**
 * Crear nuevo miembro del equipo
 * @param {Object} datos - Datos del miembro
 * @returns {Promise<Object>} Miembro creado
 */
export async function crearMiemberoEquipo(datos) {
  try {
    // Validaciones básicas
    if (!datos.nombre || datos.nombre.trim().length < 2) {
      throw new Error('Nombre debe tener al menos 2 caracteres');
    }

    if (!datos.rol || datos.rol.trim().length < 2) {
      throw new Error('Rol es requerido y debe tener al menos 2 caracteres');
    }

    if (!datos.funcion || datos.funcion.trim().length < 5) {
      throw new Error('Función debe tener al menos 5 caracteres');
    }

    if (!datos.foto_url) {
      throw new Error('URL de foto es requerida');
    }

    const miembro = await createMiembro({
      nombre: datos.nombre.trim(),
      rol: datos.rol.trim(),
      funcion: datos.funcion.trim(),
      foto_url: datos.foto_url,
      activo: datos.activo !== false,
      posicion_orden: datos.posicion_orden || 0,
    });

    return miembro;
  } catch (error) {
    throw error;
  }
}

/**
 * Actualizar miembro del equipo
 * @param {string} miembroId - ID del miembro
 * @param {Object} datos - Datos a actualizar
 * @returns {Promise<Object>} Miembro actualizado
 */
export async function actualizarMiembroEquipo(miembroId, datos) {
  try {
    // Validar que el miembro exista
    const existe = await getMiembroById(miembroId);
    if (!existe) {
      throw new Error('Miembro no encontrado');
    }

    // Validaciones de datos si se proporcionan
    if (datos.nombre && datos.nombre.trim().length < 2) {
      throw new Error('Nombre debe tener al menos 2 caracteres');
    }

    if (datos.rol && datos.rol.trim().length < 2) {
      throw new Error('Rol debe tener al menos 2 caracteres');
    }

    if (datos.funcion && datos.funcion.trim().length < 5) {
      throw new Error('Función debe tener al menos 5 caracteres');
    }

    const miembro = await updateMiembro(miembroId, {
      nombre: datos.nombre ? datos.nombre.trim() : undefined,
      rol: datos.rol ? datos.rol.trim() : undefined,
      funcion: datos.funcion ? datos.funcion.trim() : undefined,
      foto_url: datos.foto_url,
      activo: datos.activo,
      posicion_orden: datos.posicion_orden,
    });

    return miembro;
  } catch (error) {
    throw error;
  }
}

/**
 * Eliminar miembro del equipo
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<boolean>} True si se eliminó
 */
export async function eliminarMiembroEquipo(miembroId) {
  try {
    const existe = await getMiembroById(miembroId);
    if (!existe) {
      throw new Error('Miembro no encontrado');
    }

    await deleteMiembro(miembroId);
    return true;
  } catch (error) {
    throw error;
  }
}

// ========================================
// SERVICIOS DE CONFIGURACIÓN
// ========================================

/**
 * Obtener configuración del equipo de marketing
 * @returns {Promise<Object>} Configuración (con valores por defecto si no existe)
 */
export async function obtenerConfiguracionEquipo() {
  try {
    const config = await getConfig();
    if (!config) {
      // Retornar config por defecto si no existe en BD
      return {
        numero_whatsapp: null,
        titulo_seccion: 'Equipo de Marketing',
        descripcion_general: 'Conoce a nuestro equipo de marketing',
      };
    }
    return config;
  } catch (error) {
    console.error('⚠️ Error obteniendo config, usando valores por defecto:', error);
    // Retornar config por defecto si hay error
    return {
      numero_whatsapp: null,
      titulo_seccion: 'Equipo de Marketing',
      descripcion_general: 'Conoce a nuestro equipo de marketing',
    };
  }
}

/**
 * Actualizar configuración del equipo
 * @param {string} configId - ID de la configuración
 * @param {Object} datos - Datos a actualizar
 * @returns {Promise<Object>} Configuración actualizada
 */
export async function actualizarConfiguracionEquipo(configId, datos) {
  try {
    // Validar que la config exista
    const existe = await getConfigById(configId);
    if (!existe) {
      throw new Error('Configuración no encontrada');
    }

    // Validaciones
    if (datos.numero_whatsapp) {
      // Limpiar número: remover espacios, guiones, paréntesis
      const telefonoLimpio = datos.numero_whatsapp.replace(/[\s\-().]/g, '');
      if (!telefonoLimpio.match(/^\+?[0-9]{7,}$/)) {
        throw new Error('Número de WhatsApp inválido (debe contener al menos 7 dígitos)');
      }
      // Guardar el número limpio
      datos.numero_whatsapp = telefonoLimpio;
    }

    const config = await updateConfig(configId, {
      numero_whatsapp: datos.numero_whatsapp,
      Correo: datos.Correo,
      titulo_seccion: datos.titulo_seccion,
      descripcion_general: datos.descripcion_general,
      logo: datos.logo,
    });

    return config;
  } catch (error) {
    throw error;
  }
}

// Exportar todos los servicios
export default {
  obtenerMiembrosEquipo,
  obtenerMiembro,
  crearMiemberoEquipo,
  actualizarMiembroEquipo,
  eliminarMiembroEquipo,
  obtenerConfiguracionEquipo,
  actualizarConfiguracionEquipo,
};
