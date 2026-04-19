/**
 * =========================================
 * MODELO DE DATOS: ESTADÍSTICAS DIARIAS
 * =========================================
 * 
 * Define la estructura y operaciones para la tabla estadisticas_diarias
 * que almacena el histórico de interacciones por fecha.
 * 
 * @module backend/models/EstadisticasDiarias.model
 * @description Modelo de datos para estadísticas históricas diarias
 * @author Comercio en Santander
 * @created 2026-01-25
 */

import { supabaseClient } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

/**
 * Nombre de la tabla en la base de datos
 */
export const TABLE_NAME = 'estadisticas_diarias';

/**
 * Estructura de columnas de la tabla estadisticas_diarias
 */
export const ESTADISTICAS_DIARIAS_COLUMNS = {
  ID: 'id',
  TIENDA_ID: 'tienda_id',
  PRODUCTO_ID: 'producto_id',
  FECHA: 'fecha',
  VISUALIZACIONES: 'visualizaciones',
  CLICKS_WHATSAPP: 'clicks_whatsapp',
  COMPARTIDOS: 'compartidos',
  CLICKS_INSTAGRAM: 'clicks_instagram',
  CLICKS_FACEBOOK: 'clicks_facebook',
  SESIONES_UNICAS: 'sesiones_unicas',
  DISPOSITIVOS_MOBILE: 'dispositivos_mobile',
  DISPOSITIVOS_DESKTOP: 'dispositivos_desktop',
  CREADO_EN: 'creado_en',
  ACTUALIZADO_EN: 'actualizado_en',
};

// =========================================
// CLASE DEL MODELO
// =========================================

/**
 * Clase EstadisticasDiarias - Modelo de datos para estadísticas históricas
 */
export class EstadisticasDiariasModel {
  /**
   * Constructor del modelo EstadisticasDiarias
   * @param {Object} data - Datos de la estadística diaria
   */
  constructor(data = {}) {
    this.id = data.id || null;
    this.tienda_id = data.tienda_id || null;
    this.producto_id = data.producto_id || null;
    this.fecha = data.fecha || null;
    
    // Contadores del día
    this.visualizaciones = data.visualizaciones || 0;
    this.clicks_whatsapp = data.clicks_whatsapp || 0;
    this.compartidos = data.compartidos || 0;
    this.clicks_instagram = data.clicks_instagram || 0;
    this.clicks_facebook = data.clicks_facebook || 0;
    
    // Metadata
    this.sesiones_unicas = data.sesiones_unicas || 0;
    this.dispositivos_mobile = data.dispositivos_mobile || 0;
    this.dispositivos_desktop = data.dispositivos_desktop || 0;
    
    // Timestamps
    this.creado_en = data.creado_en || null;
    this.actualizado_en = data.actualizado_en || null;
  }

  /**
   * Valida los datos de la estadística
   * @returns {Object} { valid: boolean, errors: string[] }
   */
  validate() {
    const errors = [];

    if (!this.tienda_id) {
      errors.push('Se requiere tienda_id');
    }

    if (!this.fecha) {
      errors.push('Se requiere fecha');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Convierte el modelo a objeto plano para insertar en DB
   * @returns {Object}
   */
  toJSON() {
    const json = {
      tienda_id: this.tienda_id,
      producto_id: this.producto_id,
      fecha: this.fecha,
      visualizaciones: this.visualizaciones,
      clicks_whatsapp: this.clicks_whatsapp,
      compartidos: this.compartidos,
      clicks_instagram: this.clicks_instagram,
      clicks_facebook: this.clicks_facebook,
      sesiones_unicas: this.sesiones_unicas,
      dispositivos_mobile: this.dispositivos_mobile,
      dispositivos_desktop: this.dispositivos_desktop,
    };

    // Solo incluir id si existe (para updates)
    if (this.id) {
      json.id = this.id;
    }

    return json;
  }
}

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener estadísticas por rango de fechas
 * @param {number} tiendaId - ID de la tienda
 * @param {string} fechaInicio - Fecha inicio (YYYY-MM-DD)
 * @param {string} fechaFin - Fecha fin (YYYY-MM-DD)
 * @param {number|null} productoId - ID del producto (opcional)
 * @returns {Promise<Array>} Lista de estadísticas diarias
 */
export async function getEstadisticasPorRango(tiendaId, fechaInicio, fechaFin, productoId = null) {
  try {
    let query = supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(ESTADISTICAS_DIARIAS_COLUMNS.TIENDA_ID, tiendaId)
      .gte(ESTADISTICAS_DIARIAS_COLUMNS.FECHA, fechaInicio)
      .lte(ESTADISTICAS_DIARIAS_COLUMNS.FECHA, fechaFin)
      .order(ESTADISTICAS_DIARIAS_COLUMNS.FECHA, { ascending: false });

    if (productoId) {
      query = query.eq(ESTADISTICAS_DIARIAS_COLUMNS.PRODUCTO_ID, productoId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error al obtener estadísticas por rango:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error en getEstadisticasPorRango:', error);
    throw error;
  }
}

/**
 * Obtener estadísticas agregadas por fecha
 * @param {number} tiendaId - ID de la tienda
 * @param {string} fechaInicio - Fecha inicio (YYYY-MM-DD)
 * @param {string} fechaFin - Fecha fin (YYYY-MM-DD)
 * @returns {Promise<Array>} Estadísticas agregadas por fecha
 */
export async function getEstadisticasAgregadas(tiendaId, fechaInicio, fechaFin) {
  try {
    // Usar función de Supabase para obtener estadísticas por rango
    const { data, error } = await supabaseClient.rpc('obtener_estadisticas_por_rango', {
      p_tienda_id: tiendaId,
      p_fecha_inicio: fechaInicio,
      p_fecha_fin: fechaFin,
    });

    if (error) {
      console.error('Error al obtener estadísticas agregadas:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error en getEstadisticasAgregadas:', error);
    throw error;
  }
}

/**
 * Obtener estadísticas de productos top
 * @param {number} tiendaId - ID de la tienda
 * @param {string} metrica - Métrica a ordenar (visualizaciones, clicks_whatsapp, compartidos)
 * @param {number} limite - Número de productos a retornar
 * @returns {Promise<Array>} Lista de productos top
 */
export async function getProductosTop(tiendaId, metrica = 'visualizaciones', limite = 10) {
  try {
    const query = supabaseClient
      .from('producto')
      .select('id, nombre, total_visualizaciones, total_clicks_whatsapp, total_compartidos')
      .eq('tienda_id', tiendaId)
      .eq('estado_producto', 'publicado')
      .order(`total_${metrica}`, { ascending: false })
      .limit(limite);

    const { data, error } = await query;

    if (error) {
      console.error('Error al obtener productos top:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error en getProductosTop:', error);
    throw error;
  }
}

/**
 * Obtener KPIs principales de una tienda
 * @param {number} tiendaId - ID de la tienda
 * @param {string} fechaInicio - Fecha inicio (YYYY-MM-DD)
 * @param {string} fechaFin - Fecha fin (YYYY-MM-DD)
 * @returns {Promise<Object>} KPIs agregados
 */
export async function getKPIsPrincipales(tiendaId, fechaInicio, fechaFin) {
  try {
    const estadisticas = await getEstadisticasPorRango(tiendaId, fechaInicio, fechaFin);

    // Agregar todas las estadísticas
    const kpis = estadisticas.reduce(
      (acc, curr) => ({
        visualizaciones: acc.visualizaciones + (curr.visualizaciones || 0),
        clicks_whatsapp: acc.clicks_whatsapp + (curr.clicks_whatsapp || 0),
        compartidos: acc.compartidos + (curr.compartidos || 0),
        clicks_instagram: acc.clicks_instagram + (curr.clicks_instagram || 0),
        clicks_facebook: acc.clicks_facebook + (curr.clicks_facebook || 0),
      }),
      {
        visualizaciones: 0,
        clicks_whatsapp: 0,
        compartidos: 0,
        clicks_instagram: 0,
        clicks_facebook: 0,
      }
    );

    // Calcular tasa de contacto
    kpis.tasa_contacto =
      kpis.visualizaciones > 0
        ? ((kpis.clicks_whatsapp / kpis.visualizaciones) * 100).toFixed(2)
        : 0;

    return kpis;
  } catch (error) {
    console.error('Error en getKPIsPrincipales:', error);
    throw error;
  }
}

export default EstadisticasDiariasModel;
