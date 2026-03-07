/**
 * =========================================
 * SERVICIO DE ESTADÍSTICAS
 * =========================================
 * 
 * Servicio centralizado para manejar todas las estadísticas de productos y tiendas.
 * Conecta con la API de backend y proporciona datos en tiempo real.
 * 
 * @module shared/data/estadisticas
 * @author Comercio en Santander
 * @created 2026-01-25
 */

/**
 * Obtener estadísticas de una tienda
 * @param {number} tiendaId - ID de la tienda
 * @param {Object} filtros - Filtros opcionales
 * @param {string} filtros.periodo - '7d', '30d', '90d', '1y'
 * @returns {Promise<Object>} Estadísticas de la tienda
 */
export async function getEstadisticasTienda(tiendaId, filtros = {}) {
  try {
    const params = new URLSearchParams({
      tienda_id: tiendaId,
      periodo: filtros.periodo || '30d'
    });

    const response = await fetch(`/api/estadisticas/tienda?${params}`, {
      credentials: 'include'
    });
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Error al obtener estadísticas');
    }

    return data.data;
  } catch (error) {
    console.error('❌ [getEstadisticasTienda] Error:', error);
    return getEstadisticasFallback();
  }
}

/**
 * Obtener productos más vistos de una tienda
 * @param {number} tiendaId - ID de la tienda
 * @param {Object} opciones - Opciones de consulta
 * @param {number} opciones.limit - Número máximo de productos
 * @returns {Promise<Array>} Lista de productos más vistos
 */
export async function getProductosMasVistos(tiendaId, opciones = {}) {
  try {
    const params = new URLSearchParams({
      tiendaId: tiendaId,
      metrica: 'visualizaciones',
      limit: opciones.limit || 10
    });

    const response = await fetch(`/api/estadisticas/productos/top?${params}`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      const error = new Error(`Error HTTP: ${response.status}`);
      error.status = response.status;
      throw error;
    }
    
    const data = await response.json();

    if (!data.success) {
      const error = new Error(data.error || 'Error al obtener productos');
      error.status = response.status;
      throw error;
    }

    // Transformar de {producto_id, producto_nombre, valor_metrica} a {id, nombre, total_visualizaciones}
    return (data.data || []).map(p => ({
      id: p.producto_id,
      nombre: p.producto_nombre,
      total_visualizaciones: p.valor_metrica
    }));
  } catch (error) {
    console.error('❌ [getProductosMasVistos] Error:', error);
    // Retornar array vacío en lugar de lanzar error
    return [];
  }
}

/**
 * Obtener productos con más contactos WhatsApp
 * @param {number} tiendaId - ID de la tienda
 * @param {Object} opciones - Opciones de consulta
 * @returns {Promise<Array>} Lista de productos con más contactos
 */
export async function getProductosMasContactados(tiendaId, opciones = {}) {
  try {
    const params = new URLSearchParams({
      tiendaId: tiendaId,
      metrica: 'clicks_whatsapp',
      limit: opciones.limit || 10
    });

    const response = await fetch(`/api/estadisticas/productos/top?${params}`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      const error = new Error(`Error HTTP: ${response.status}`);
      error.status = response.status;
      throw error;
    }
    
    const data = await response.json();

    if (!data.success) {
      const error = new Error(data.error || 'Error al obtener productos');
      error.status = response.status;
      throw error;
    }

    // Transformar de {producto_id, producto_nombre, valor_metrica} a {id, nombre, total_clicks_whatsapp}
    return (data.data || []).map(p => ({
      id: p.producto_id,
      nombre: p.producto_nombre,
      total_clicks_whatsapp: p.valor_metrica
    }));
  } catch (error) {
    console.error('❌ [getProductosMasContactados] Error:', error);
    // Retornar array vacío en lugar de lanzar error
    return [];
  }
}

/**
 * Obtener productos más compartidos
 * @param {number} tiendaId - ID de la tienda
 * @param {Object} opciones - Opciones de consulta
 * @returns {Promise<Array>} Lista de productos más compartidos
 */
export async function getProductosMasCompartidos(tiendaId, opciones = {}) {
  try {
    const params = new URLSearchParams({
      tiendaId: tiendaId,
      metrica: 'compartidos',
      limit: opciones.limit || 10
    });

    const response = await fetch(`/api/estadisticas/productos/top?${params}`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      const error = new Error(`Error HTTP: ${response.status}`);
      error.status = response.status;
      throw error;
    }
    
    const data = await response.json();

    if (!data.success) {
      const error = new Error(data.error || 'Error al obtener productos');
      error.status = response.status;
      throw error;
    }

    // Transformar de {producto_id, producto_nombre, valor_metrica} a {id, nombre, total_compartidos}
    return (data.data || []).map(p => ({
      id: p.producto_id,
      nombre: p.producto_nombre,
      total_compartidos: p.valor_metrica
    }));
  } catch (error) {
    console.error('❌ [getProductosMasCompartidos] Error:', error);
    // Retornar array vacío en lugar de lanzar error
    return [];
  }
}

/**
 * Obtener datos para gráfico de actividad temporal
 * @param {number} tiendaId - ID de la tienda
 * @param {string} periodo - '7d', '30d', '90d', '1y'
 * @returns {Promise<Array>} Datos para el gráfico
 */
export async function getDatosGraficoActividad(tiendaId, periodo = '30d') {
  try {
    const response = await fetch(`/api/estadisticas/grafico/actividad`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tienda_id: tiendaId, periodo })
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Error al obtener datos del gráfico');
    }

    return data.data;
  } catch (error) {
    console.error('❌ [getDatosGraficoActividad] Error:', error);
    return [];
  }
}

/**
 * Obtener estadísticas históricas por rango de fechas personalizado
 * @param {number} tiendaId - ID de la tienda
 * @param {Object} opciones - Opciones de consulta
 * @param {string} opciones.inicio - Fecha inicio (YYYY-MM-DD)
 * @param {string} opciones.fin - Fecha fin (YYYY-MM-DD)
 * @param {number} opciones.producto_id - Filtrar por producto (opcional)
 * @returns {Promise<Array>} Estadísticas por día
 */
async function fetchConReintentoAuth(url, options = {}, maxRetries = 1) {
  let ultimoResponse = null;

  for (let intento = 0; intento <= maxRetries; intento++) {
    const response = await fetch(url, {
      credentials: 'include',
      ...options,
    });

    ultimoResponse = response;

    if (response.status !== 401) {
      return response;
    }

    if (intento < maxRetries) {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  return ultimoResponse;
}

export async function getEstadisticasPorRango(tiendaId, opciones = {}) {
  try {
    // Convertir fechas a strings si son objetos Date
    const fechaInicioStr = opciones.inicio 
      ? (typeof opciones.inicio === 'string' ? opciones.inicio : formatFecha(opciones.inicio))
      : formatFecha(getFechaInicio('30d'));
      
    const fechaFinStr = opciones.fin
      ? (typeof opciones.fin === 'string' ? opciones.fin : formatFecha(opciones.fin))
      : getFechaActual();
    
    const params = new URLSearchParams({
      tiendaId: tiendaId,
      fechaInicio: fechaInicioStr,
      fechaFin: fechaFinStr
    });

    if (opciones.producto_id) {
      params.append('producto_id', opciones.producto_id);
    }

    const response = await fetchConReintentoAuth(`/api/estadisticas/historico?${params}`, {}, 1);
    
    if (!response.ok) {
      console.warn(`⚠️ [getEstadisticasPorRango] Error HTTP ${response.status} - retornando []`);
      return [];
    }
    
    const data = await response.json();

    if (!data.success) {
      console.warn(`⚠️ [getEstadisticasPorRango] API error: ${data.error || 'sin detalle'} - retornando []`);
      return [];
    }

    return data.data;
  } catch (error) {
    console.error('❌ [getEstadisticasPorRango] Error:', error);
    // Retornar array vacío en lugar de lanzar error
    return [];
  }
}

/**
 * Obtener comparativa entre dos períodos
 * @param {number} tiendaId - ID de la tienda
 * @param {string} periodoActual - '7d', '30d', '90d'
 * @returns {Promise<Object>} Comparativa de períodos
 */
export async function getComparativaPeriodos(tiendaId, periodoActual = '30d') {
  try {
    const fechaFinActualStr = getFechaActual();
    const fechaInicioActualObj = getFechaInicio(periodoActual);
    const fechaInicioActualStr = formatFecha(fechaInicioActualObj);
    
    // Calcular período anterior
    const dias = calcularDiasPeriodo(periodoActual);
    const fechaFinAnteriorObj = new Date(fechaInicioActualObj);
    fechaFinAnteriorObj.setDate(fechaFinAnteriorObj.getDate() - 1);
    const fechaInicioAnteriorObj = new Date(fechaFinAnteriorObj);
    fechaInicioAnteriorObj.setDate(fechaInicioAnteriorObj.getDate() - dias);

    // Obtener estadísticas de ambos períodos
    const [statsActual, statsAnterior] = await Promise.all([
      getEstadisticasPorRango(tiendaId, {
        inicio: fechaInicioActualStr,
        fin: fechaFinActualStr
      }),
      getEstadisticasPorRango(tiendaId, {
        inicio: formatFecha(fechaInicioAnteriorObj),
        fin: formatFecha(fechaFinAnteriorObj)
      })
    ]);

    // Calcular totales
    const totalesActual = calcularTotales(statsActual);
    const totalesAnterior = calcularTotales(statsAnterior);

    return {
      actual: totalesActual,
      anterior: totalesAnterior,
      crecimiento: {
        visualizaciones: calcularCrecimiento(totalesActual.visualizaciones, totalesAnterior.visualizaciones),
        clicks_whatsapp: calcularCrecimiento(totalesActual.clicks_whatsapp, totalesAnterior.clicks_whatsapp),
        compartidos: calcularCrecimiento(totalesActual.compartidos, totalesAnterior.compartidos),
        tasa_contacto: calcularCrecimiento(
          calcularTasaConversion(totalesActual),
          calcularTasaConversion(totalesAnterior)
        )
      }
    };
  } catch (error) {
    console.error('❌ [getComparativaPeriodos] Error:', error);
    return {
      actual: {},
      anterior: {},
      crecimiento: {}
    };
  }
}

/**
 * Obtener tendencia de actividad (para detectar patrones)
 * @param {number} tiendaId - ID de la tienda
 * @param {string} periodo - Período a analizar
 * @returns {Promise<Object>} Análisis de tendencia
 */
export async function getTendenciaActividad(tiendaId, periodo = '30d') {
  try {
    const historico = await getEstadisticasPorRango(tiendaId, {
      fecha_inicio: getFechaInicio(periodo),
      fecha_fin: getFechaActual()
    });

    if (historico.length === 0) {
      return { tendencia: 'sin_datos', promedio_diario: 0 };
    }

    const totales = calcularTotales(historico);
    const promedioDiario = Math.round(totales.visualizaciones / historico.length);
    
    // Calcular si la tendencia es ascendente o descendente
    const mitad = Math.floor(historico.length / 2);
    const primeraMs = calcularTotales(historico.slice(0, mitad));
    const segundaMitad = calcularTotales(historico.slice(mitad));
    
    let tendencia = 'estable';
    const diferencia = segundaMitad.visualizaciones - primeraMs.visualizaciones;
    
    if (diferencia > primeraMs.visualizaciones * 0.1) {
      tendencia = 'ascendente';
    } else if (diferencia < -primeraMs.visualizaciones * 0.1) {
      tendencia = 'descendente';
    }

    return {
      tendencia,
      promedio_diario: promedioDiario,
      mejor_dia: encontrarMejorDia(historico),
      peor_dia: encontrarPeorDia(historico)
    };
  } catch (error) {
    console.error('❌ [getTendenciaActividad] Error:', error);
    return { tendencia: 'error', promedio_diario: 0 };
  }
}

/**
 * Calcular tasa de conversión (contactos / visualizaciones)
 * @param {Object} stats - Estadísticas con visualizaciones y contactos
 * @returns {number} Tasa de conversión en porcentaje
 */
export function calcularTasaConversion(stats) {
  if (!stats || !stats.total_visualizaciones || stats.total_visualizaciones === 0) {
    return 0;
  }

  const tasa = (stats.total_clicks_whatsapp / stats.total_visualizaciones) * 100;
  return Math.round(tasa * 100) / 100; // 2 decimales
}

/**
 * Formatear número grande con abreviaciones (1.2K, 5.6M, etc.)
 * @param {number} num - Número a formatear
 * @returns {string} Número formateado
 */
export function formatearNumeroGrande(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

/**
 * Obtener estadísticas de fallback (cuando falla la API)
 * @returns {Object} Estadísticas vacías
 */
function getEstadisticasFallback() {
  return {
    total_productos: 0,
    total_visualizaciones: 0,
    total_clicks_whatsapp: 0,
    total_compartidos: 0,
    total_clicks_instagram: 0,
    total_clicks_facebook: 0,
    tasa_contacto: 0,
    producto_mas_visto: null,
    producto_mas_contactado: null
  };
}

/**
 * Calcular porcentaje de crecimiento entre dos valores
 * @param {number} actual - Valor actual
 * @param {number} anterior - Valor anterior
 * @returns {number} Porcentaje de crecimiento
 */
export function calcularCrecimiento(actual, anterior) {
  if (!anterior || anterior === 0) return actual > 0 ? 100 : 0;
  return Math.round(((actual - anterior) / anterior) * 100);
}

/**
 * Obtener fecha actual en formato YYYY-MM-DD
 * @returns {string} Fecha actual
 */
function getFechaActual() {
  return formatFecha(new Date());
}

/**
 * Obtener fecha de inicio según período
 * @param {string} periodo - '7d', '30d', '90d', '1y'
 * @returns {Date} Fecha de inicio
 */
function getFechaInicio(periodo) {
  const fecha = new Date();
  const dias = calcularDiasPeriodo(periodo);
  fecha.setDate(fecha.getDate() - dias);
  return fecha;
}

/**
 * Calcular número de días según período
 * @param {string} periodo - '7d', '30d', '90d', '1y'
 * @returns {number} Número de días
 */
function calcularDiasPeriodo(periodo) {
  const periodos = {
    '7d': 7,
    '30d': 30,
    '90d': 90,
    '1y': 365,
    '24h': 1
  };
  return periodos[periodo] || 30;
}

/**
 * Formatear fecha a YYYY-MM-DD
 * @param {Date|string} fecha - Objeto Date o string de fecha
 * @returns {string} Fecha formateada
 */
function formatFecha(fecha) {
  // Si ya es un string en formato correcto, retornarlo
  if (typeof fecha === 'string') {
    return fecha;
  }
  
  // Si es un objeto Date, usar UTC para evitar problemas de zona horaria
  // toISOString() retorna formato UTC (YYYY-MM-DDTHH:MM:SS.sssZ)
  // split('T')[0] extrae solo la parte de la fecha
  return fecha.toISOString().split('T')[0];
}

/**
 * Calcular totales de un array de estadísticas diarias
 * @param {Array} stats - Array de estadísticas por día
 * @returns {Object} Totales sumados
 */
function calcularTotales(stats) {
  return stats.reduce((acc, day) => ({
    visualizaciones: (acc.visualizaciones || 0) + (day.visualizaciones || 0),
    clicks_whatsapp: (acc.clicks_whatsapp || 0) + (day.clicks_whatsapp || 0),
    compartidos: (acc.compartidos || 0) + (day.compartidos || 0),
    clicks_instagram: (acc.clicks_instagram || 0) + (day.clicks_instagram || 0),
    clicks_facebook: (acc.clicks_facebook || 0) + (day.clicks_facebook || 0)
  }), {});
}

/**
 * Encontrar el día con más actividad
 * @param {Array} historico - Histórico de estadísticas
 * @returns {Object} Día con más visualizaciones
 */
function encontrarMejorDia(historico) {
  if (historico.length === 0) return null;
  return historico.reduce((mejor, dia) => 
    dia.visualizaciones > (mejor.visualizaciones || 0) ? dia : mejor
  );
}

/**
 * Encontrar el día con menos actividad
 * @param {Array} historico - Histórico de estadísticas
 * @returns {Object} Día con menos visualizaciones
 */
function encontrarPeorDia(historico) {
  if (historico.length === 0) return null;
  return historico.reduce((peor, dia) => 
    dia.visualizaciones < (peor.visualizaciones || Infinity) ? dia : peor
  );
}

/**
 * Obtener estadísticas resumidas para KPIs (solo métricas de conexión, NO ventas)
 * @param {number} tiendaId - ID de la tienda
 * @param {string} periodo - Período de tiempo ('30d', 'custom', etc.)
 * @param {Object} fechas - Fechas personalizadas (opcional) { inicio, fin }
 * @returns {Promise<Array>} KPIs principales (visualizaciones, contactos, compartidos, tasa)
 */
export async function getKPIsPrincipales(tiendaId, periodo = '30d', fechas = null) {
  // Función helper para retornar KPIs vacíos
  const getKPIsVacios = () => [
    {
      id: 'visualizaciones',
      titulo: 'Visualizaciones',
      valor: 0,
      icono: '👁️'
    },
    {
      id: 'contactos',
      titulo: 'Contactos WhatsApp',
      valor: 0,
      icono: '💬'
    },
    {
      id: 'compartidos',
      titulo: 'Compartidos',
      valor: 0,
      icono: '📤'
    },
    {
      id: 'tasa_contacto',
      titulo: 'Tasa de Contacto',
      valor: '0%',
      icono: '📊'
    }
  ];

  try {
    const params = new URLSearchParams({
      tiendaId: tiendaId,
      periodo: periodo
    });

    // Si es período personalizado, agregar fechas específicas
    if (periodo === 'custom' && fechas) {
      params.set('fechaInicio', fechas.inicio);
      params.set('fechaFin', fechas.fin);
    }

    const response = await fetch(`/api/estadisticas/kpis?${params}`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      console.warn('⚠️ [getKPIsPrincipales] Error HTTP:', response.status, '- Retornando KPIs vacíos');
      return getKPIsVacios();
    }
    
    const data = await response.json();
    
    console.log('📊 [getKPIsPrincipales] Respuesta del API:', data);

    if (!data.success) {
      console.warn('⚠️ [getKPIsPrincipales] API error:', data.error, '- Retornando KPIs vacíos');
      return getKPIsVacios();
    }

    // La API retorna data.data como objeto: {total_visualizaciones: ..., total_clicks_whatsapp: ...}
    // Puede ser array o objeto dependiendo de la fuente (RPC o fallback)
    const rawData = Array.isArray(data.data) ? data.data[0] : data.data;
    
    console.log('📊 [getKPIsPrincipales] rawData:', rawData);
    
    // Si no hay datos, retornar KPIs vacíos
    if (!rawData) {
      console.warn('⚠️ [getKPIsPrincipales] Sin datos (rawData es null/undefined) - Retornando KPIs vacíos');
      return getKPIsVacios();
    }
    
    // Calcular tasa de conversión
    const visualizaciones = rawData.total_visualizaciones || 0;
    const contactos = rawData.total_clicks_whatsapp || 0;
    const tasaContacto = visualizaciones > 0
      ? ((contactos / visualizaciones) * 100).toFixed(2)
      : 0;

    console.log('📊 [getKPIsPrincipales] KPIs calculados:', { visualizaciones, contactos, tasaContacto });

    // Transformar al formato esperado por el componente
    return [
      {
        id: 'visualizaciones',
        titulo: 'Visualizaciones',
        valor: visualizaciones,
        icono: '👁️'
      },
      {
        id: 'contactos',
        titulo: 'Contactos WhatsApp',
        valor: contactos,
        icono: '💬'
      },
      {
        id: 'compartidos',
        titulo: 'Compartidos',
        valor: rawData.total_compartidos || 0,
        icono: '📤'
      },
      {
        id: 'tasa_contacto',
        titulo: 'Tasa de Contacto',
        valor: `${tasaContacto}%`,
        icono: '📊'
      }
    ];
  } catch (error) {
    console.error('❌ [getKPIsPrincipales] Error:', error);
    // En caso de error, retornar KPIs vacíos en lugar de lanzar excepción
    return getKPIsVacios();
  }
}

/**
 * Parsear período a objeto con fechas inicio y fin
 * @param {string} periodo - '24h', '7d', '30d', '90d', '1y'
 * @returns {Object} { inicio: 'YYYY-MM-DD', fin: 'YYYY-MM-DD' }
 */
export function parsearPeriodo(periodo) {
  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);
  
  const fechaFin = formatFecha(hoy);
  let fechaInicio;
  
  switch (periodo) {
    case '24h':
      const ayer = new Date(hoy);
      ayer.setDate(ayer.getDate() - 1);
      fechaInicio = formatFecha(ayer);
      break;
    case '7d':
      const hace7dias = new Date(hoy);
      hace7dias.setDate(hace7dias.getDate() - 7);
      fechaInicio = formatFecha(hace7dias);
      break;
    case '30d':
      const hace30dias = new Date(hoy);
      hace30dias.setDate(hace30dias.getDate() - 30);
      fechaInicio = formatFecha(hace30dias);
      break;
    case '90d':
      const hace90dias = new Date(hoy);
      hace90dias.setDate(hace90dias.getDate() - 90);
      fechaInicio = formatFecha(hace90dias);
      break;
    case '1y':
      const hace1ano = new Date(hoy);
      hace1ano.setFullYear(hace1ano.getFullYear() - 1);
      fechaInicio = formatFecha(hace1ano);
      break;
    default:
      const hace30diasDefault = new Date(hoy);
      hace30diasDefault.setDate(hace30diasDefault.getDate() - 30);
      fechaInicio = formatFecha(hace30diasDefault);
  }
  
  return { inicio: fechaInicio, fin: fechaFin };
}

export default {
  getEstadisticasTienda,
  getProductosMasVistos,
  getProductosMasContactados,
  getProductosMasCompartidos,
  getDatosGraficoActividad,
  getEstadisticasPorRango,
  getComparativaPeriodos,
  getTendenciaActividad,
  getKPIsPrincipales,
  calcularTasaConversion,
  calcularCrecimiento,
  formatearNumeroGrande,
  parsearPeriodo
};
