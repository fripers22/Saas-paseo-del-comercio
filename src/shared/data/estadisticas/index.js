/**
 * =========================================
 * ÍNDICE DEL MÓDULO DE ESTADÍSTICAS
 * =========================================
 * 
 * Re-exporta todas las funciones del servicio de estadísticas
 * para facilitar las importaciones.
 * 
 * @module shared/data/estadisticas
 */

export {
  // Funciones principales
  getKPIsPrincipales,
  getEstadisticasPorRango,
  getProductosMasVistos,
  getProductosMasContactados,
  getProductosMasCompartidos,
  getComparativaPeriodos,
  getEstadisticasTienda,
  getDatosGraficoActividad,
  getTendenciaActividad,
  
  // Funciones auxiliares
  parsearPeriodo,
  calcularTasaConversion,
  calcularCrecimiento,
  formatearNumeroGrande
} from './estadisticasService';

// Export por defecto del servicio completo
export { default } from './estadisticasService';
