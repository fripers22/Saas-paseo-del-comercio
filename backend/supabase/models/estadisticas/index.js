/**
 * =========================================
 * ÍNDICE DE MÓDULO: ESTADÍSTICAS
 * =========================================
 * 
 * Exporta el modelo y funciones de estadísticas diarias
 * 
 * @module backend/models/estadisticas
 * @author Comercio en Santander
 * @created 2026-01-25
 */

export { default as EstadisticasDiariasModel } from './EstadisticasDiarias.model.js';
export { 
  TABLE_NAME,
  ESTADISTICAS_DIARIAS_COLUMNS,
  getEstadisticasPorRango,
  getEstadisticasAgregadas,
  getProductosTop,
  getKPIsPrincipales
} from './EstadisticasDiarias.model.js';
