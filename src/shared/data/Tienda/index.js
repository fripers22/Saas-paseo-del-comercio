/**
 * =========================================
 * ÍNDICE: DATOS DE TIENDA
 * =========================================
 * 
 * Punto de entrada centralizado para todos los datos,
 * servicios y utilidades relacionados con tiendas.
 * 
 * @module shared/data/Tienda
 */

// Tipos y estructuras
export {
  STORE_FIELDS,
  ETIQUETA_FIELDS,
  HORARIO_FIELDS,
  IMAGEN_FIELDS,
  DIAS_SEMANA,
  TIPO_HORARIO,
  TIPO_IMAGEN,
  REDES_SOCIALES,
  SOCIAL_ICONS,
  initialStoreData,
  initialEtiquetaData,
  initialHorarioData,
  initialImagenData
} from './storeTypes';

// Servicios de API
export {
  getStoresByUser,
  getStoreById,
  createStore,
  updateStore,
  getEtiquetas,
  createEtiqueta,
  getHorarios,
  createHorario,
  getImagenes,
  createImagen
} from './storeService';

// Helpers y utilidades
export {
  formatDate,
  getNombreDia,
  formatHorario,
  groupHorarios,
  getSocialUrl,
  hasRedesSociales,
  getActiveRedesSociales,
  isValidEmail,
  isValidPhone,
  isValidTime,
  mapStoreForFrontend,
  mapStoreForDatabase
} from './storeHelpers';

// Export default con todo
export { default as storeTypes } from './storeTypes';
export { default as storeService } from './storeService';
export { default as storeHelpers } from './storeHelpers';
