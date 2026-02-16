/**
 * =========================================
 * DATOS DE REDES SOCIALES
 * =========================================
 * 
 * Datos centralizados de redes sociales de la empresa.
 * Incluye enlaces, iconos SVG y configuración de cada red social.
 * 
 * @module shared/data/RedesSociales
 * @description Información de redes sociales (Facebook, Instagram, WhatsApp, etc.)
 * @author Comercio en Santander
 * @created 2026-01-16
 */

/**
 * Configuración de redes sociales (fallback estático)
 * Los datos reales se cargan desde Supabase
 * @type {Array<Object>}
 */
export const redesSociales = [];

/**
 * Obtener red social por nombre
 * @param {string} nombre - Nombre de la red social
 * @returns {Object|null} Objeto de red social o null
 */
export function getRedSocialByNombre(nombre) {
  return redesSociales.find(red => red.nombre.toLowerCase() === nombre.toLowerCase()) || null;
}

/**
 * Obtener todas las redes sociales
 * @returns {Array<Object>} Array de redes sociales
 */
export function getAllRedesSociales() {
  return redesSociales;
}

/**
 * Componente helper para renderizar icono SVG de red social
 * @param {Object} redSocial - Objeto de red social
 * @returns {JSX.Element} Elemento SVG
 */
export function renderSocialIcon(redSocial) {
  if (!redSocial || !redSocial.icon) return null;

  const { viewBox, path, paths } = redSocial.icon;

  // Si tiene un solo path
  if (path) {
    return (
      <svg viewBox={viewBox} fill="currentColor" width="24" height="24">
        <path d={path} />
      </svg>
    );
  }

  // Si tiene múltiples paths o elementos
  if (paths) {
    return (
      <svg viewBox={viewBox} fill="currentColor" width="24" height="24">
        {paths.map((pathData, index) => {
          if (pathData.type === 'path') {
            return <path key={index} {...pathData.attrs} />;
          }
          if (pathData.type === 'circle') {
            return <circle key={index} {...pathData.attrs} />;
          }
          if (pathData.type === 'rect') {
            return <rect key={index} {...pathData.attrs} />;
          }
          return null;
        })}
      </svg>
    );
  }

  return null;
}

export default {
  redesSociales,
  getRedSocialByNombre,
  getAllRedesSociales,
  renderSocialIcon
};
