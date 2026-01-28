/**
 * =========================================
 * DATOS DE CONTACTO DE LA EMPRESA
 * =========================================
 * 
 * Datos centralizados de contacto de Paseo del Comercio.
 * Los datos se obtienen dinámicamente desde Supabase mediante
 * el Context ContactosEmpresaContext.
 * 
 * @module shared/data/ContactoEmpresa
 * @description Estructura y fallbacks para contactos
 * @author Comercio en Santander
 * @created 2026-01-16
 */

/**
 * Array vacío como fallback inicial
 * Los datos reales se cargan desde Supabase
 * @type {Array<Object>}
 */
export const contactosEmpresa = [];

/**
 * Información de la empresa (datos estáticos de branding)
 */
export const empresaInfo = {
  nombre: 'Paseo del Comercio',
  nombreCompleto: 'Paseo del Comercio S.A.',
  tagline: 'Tu centro comercial virtual',
  año: new Date().getFullYear()
};

/**
 * Obtener contacto por nombre
 * @param {string} nombre - Nombre del contacto (email, phone, company)
 * @returns {Object|null} Objeto de contacto o null
 */
export function getContactoByNombre(nombre) {
  return contactosEmpresa.find(c => c.nombre === nombre) || null;
}

/**
 * Obtener todos los contactos
 * @returns {Array<Object>} Array de contactos
 */
export function getAllContactos() {
  return contactosEmpresa;
}

export default {
  contactosEmpresa,
  empresaInfo,
  getContactoByNombre,
  getAllContactos
};
