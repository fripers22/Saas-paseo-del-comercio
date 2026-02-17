/**
 * =========================================
 * HELPERS Y UTILIDADES: TIENDA
 * =========================================
 * 
 * Funciones auxiliares para trabajar con datos de tienda
 * 
 * @module shared/data/Tienda/storeHelpers
 */

import { DIAS_SEMANA, SOCIAL_ICONS } from './storeTypes';

// =========================================
// UTILIDADES
// =========================================

/**
 * Extrae un string de valores que pueden ser string u objeto
 * Maneja tanto strings como objetos {url_imagen: 'url'}
 */
const getValueAsString = (value) => {
  if (!value) return null;
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object' && value.url_imagen) return value.url_imagen.trim();
  return null;
};

// =========================================
// FORMATEO DE DATOS
// ========================================

/**
 * Formatear fecha en formato legible
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      month: 'long', 
      year: 'numeric' 
    });
  } catch (error) {
    console.error('Error al formatear fecha:', error);
    return 'Fecha inválida';
  }
}

/**
 * Obtener el nombre del día de la semana
 * @param {number} diaSemana - Número del día (0-6)
 * @returns {string} Nombre del día
 */
export function getNombreDia(diaSemana) {
  if (diaSemana < 0 || diaSemana > 6) {
    return 'Día inválido';
  }
  return DIAS_SEMANA[diaSemana];
}

/**
 * Formatear horario
 * @param {Object} horario - Objeto de horario
 * @returns {string} Horario formateado
 */
export function formatHorario(horario) {
  if (!horario) return '';
  
  if (horario.cerrado) {
    return 'Cerrado';
  }
  
  return `${horario.apertura} - ${horario.cierre}`;
}

/**
 * Agrupar horarios por días consecutivos
 * @param {Array} horarios - Array de horarios
 * @returns {Array} Horarios agrupados
 */
export function groupHorarios(horarios) {
  if (!horarios || horarios.length === 0) return [];
  
  const sorted = [...horarios].sort((a, b) => a.dia_semana - b.dia_semana);
  const grouped = [];
  let currentGroup = [sorted[0]];
  
  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const previous = sorted[i - 1];
    
    // Si tienen el mismo horario y son consecutivos, agregar al grupo
    if (
      current.apertura === previous.apertura &&
      current.cierre === previous.cierre &&
      current.cerrado === previous.cerrado &&
      current.dia_semana === previous.dia_semana + 1
    ) {
      currentGroup.push(current);
    } else {
      grouped.push(currentGroup);
      currentGroup = [current];
    }
  }
  
  grouped.push(currentGroup);
  
  return grouped.map(group => {
    if (group.length === 1) {
      return {
        dias: getNombreDia(group[0].dia_semana),
        horario: formatHorario(group[0])
      };
    } else {
      return {
        dias: `${getNombreDia(group[0].dia_semana)} - ${getNombreDia(group[group.length - 1].dia_semana)}`,
        horario: formatHorario(group[0])
      };
    }
  });
}

// =========================================
// REDES SOCIALES
// =========================================

/**
 * Obtener URL completa de red social
 * @param {string} network - Nombre de la red social
 * @param {string} handle - Usuario/handle
 * @returns {string} URL completa
 */
export function getSocialUrl(network, handle) {
  if (!network || !handle) return '#';
  
  const socialConfig = SOCIAL_ICONS[network.toLowerCase()];
  if (!socialConfig) return '#';
  
  return socialConfig.urlTemplate.replace('{handle}', handle);
}

/**
 * Verificar si las redes sociales están configuradas
 * @param {Object} redesSociales - Objeto de redes sociales
 * @returns {boolean}
 */
export function hasRedesSociales(redesSociales) {
  if (!redesSociales) return false;
  
  return Object.values(redesSociales).some(value => {
    const strValue = getValueAsString(value);
    return strValue && strValue !== '';
  });
}

/**
 * Obtener array de redes sociales activas
 * @param {Object} redesSociales - Objeto de redes sociales
 * @returns {Array} Array de redes activas con sus datos
 */
export function getActiveRedesSociales(redesSociales) {
  if (!redesSociales) return [];
  
  return Object.entries(redesSociales)
    .filter(([_, handle]) => {
      const strHandle = getValueAsString(handle);
      return strHandle && strHandle !== '';
    })
    .map(([network, handle]) => {
      const strHandle = getValueAsString(handle);
      return {
        network,
        handle: strHandle,
        url: getSocialUrl(network, strHandle),
        icon: SOCIAL_ICONS[network]?.icon,
        color: SOCIAL_ICONS[network]?.color
      };
    });
}

// =========================================
// VALIDACIONES
// =========================================

/**
 * Validar email
 * @param {string} email - Email a validar
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (!email) return false;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Validar teléfono colombiano
 * @param {string} phone - Teléfono a validar
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  if (!phone) return false;
  // Acepta formato: +57 3001234567 o 3001234567
  const regex = /^(\+57)?[0-9]{10}$/;
  return regex.test(phone.replace(/\s/g, ''));
}

/**
 * Validar horario
 * @param {string} time - Hora en formato HH:MM
 * @returns {boolean}
 */
export function isValidTime(time) {
  if (!time) return false;
  const regex = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
  return regex.test(time);
}

// =========================================
// TRANSFORMACIONES
// =========================================

/**
 * Mapear datos de tienda para el frontend
 * @param {Object} storeData - Datos de la tienda desde BD
 * @returns {Object} Datos transformados
 */
export function mapStoreForFrontend(storeData) {
  if (!storeData) return null;
  
  return {
    ...storeData,
    fechaCreacionFormateada: formatDate(storeData.fecha_creacion),
    tieneContacto: !!(storeData.email_contacto || storeData.telefono_contacto),
    tieneRedesSociales: hasRedesSociales(storeData.redes_sociales),
    redesSocialesActivas: getActiveRedesSociales(storeData.redes_sociales)
  };
}

/**
 * Mapear datos de tienda para la BD
 * @param {Object} formData - Datos del formulario
 * @returns {Object} Datos para enviar a BD
 */
export function mapStoreForDatabase(formData) {
  return {
    nombre_tienda: formData.nombre_tienda,
    descripcion: formData.descripcion,
    email_contacto: formData.email_contacto || null,
    telefono_contacto: formData.telefono_contacto || null,
    direccion: formData.direccion || null,
    redes_sociales: formData.redes_sociales || {},
    organizacion_id: formData.organizacion_id || null
  };
}

export default {
  // Formateo
  formatDate,
  getNombreDia,
  formatHorario,
  groupHorarios,
  // Redes sociales
  getSocialUrl,
  hasRedesSociales,
  getActiveRedesSociales,
  // Validaciones
  isValidEmail,
  isValidPhone,
  isValidTime,
  // Transformaciones
  mapStoreForFrontend,
  mapStoreForDatabase
};
