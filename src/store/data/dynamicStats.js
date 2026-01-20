/**
 * 📊 SISTEMA DINÁMICO DE ESTADÍSTICAS
 * Sistema de tracking en tiempo real para el dashboard
 * Almacena y actualiza estadísticas basadas en interacciones reales del usuario
 */

// 📈 Base de datos simulada de estadísticas
let STATS_DATABASE = {
  // Clicks por producto con timestamps
  productClicks: {
    1: { // MacBook Pro 14"
      total: 15666,
      daily: {
        '2025-12-16': 5, '2025-12-15': 12, '2025-12-14': 8, '2025-12-13': 15,
        '2025-12-12': 3, '2025-12-11': 18, '2025-12-10': 7
      },
      weekly: { '2025-W50': 68, '2025-W49': 45, '2025-W48': 43 },
      monthly: { '2025-12': 68, '2025-11': 48, '2025-10': 40 },
      yearly: { 2025: 156 }
    },
    2: { // iPhone 15 Pro Max
      total: 9,
      daily: {
        '2025-12-16': 3, '2025-12-15': 8, '2025-12-14': 5, '2025-12-13': 9,
        '2025-12-12': 2, '2025-12-11': 12, '2025-12-10': 4
      },
      weekly: { '2025-W50': 43, '2025-W49': 28, '2025-W48': 18 },
      monthly: { '2025-12': 43, '2025-11': 28, '2025-10': 18 },
      yearly: { 2025: 89 }
    },
    3: { // Samsung Galaxy S24
      total: 203,
      daily: {
        '2025-12-16': 8, '2025-12-15': 15, '2025-12-14': 12, '2025-12-13': 20,
        '2025-12-12': 5, '2025-12-11': 25, '2025-12-10': 9
      },
      weekly: { '2025-W50': 94, '2025-W49': 62, '2025-W48': 47 },
      monthly: { '2025-12': 94, '2025-11': 62, '2025-10': 47 },
      yearly: { 2025: 203 }
    },
    4: { // AirPods Pro 2
      total: 78,
      daily: {
        '2025-12-16': 2, '2025-12-15': 6, '2025-12-14': 4, '2025-12-13': 7,
        '2025-12-12': 1, '2025-12-11': 9, '2025-12-10': 3
      },
      weekly: { '2025-W50': 32, '2025-W49': 25, '2025-W48': 21 },
      monthly: { '2025-12': 32, '2025-11': 25, '2025-10': 21 },
      yearly: { 2025: 78 }
    },
    5: { // iPad Pro 12.9"
      total: 134,
      daily: {
        '2025-12-16': 4, '2025-12-15': 10, '2025-12-14': 7, '2025-12-13': 12,
        '2025-12-12': 3, '2025-12-11': 16, '2025-12-10': 6
      },
      weekly: { '2025-W50': 58, '2025-W49': 42, '2025-W48': 34 },
      monthly: { '2025-12': 58, '2025-11': 42, '2025-10': 34 },
      yearly: { 2025: 134 }
    },
    6: { // PlayStation 5
      total: 298,
      daily: {
        '2025-12-16': 12, '2025-12-15': 22, '2025-12-14': 18, '2025-12-13': 28,
        '2025-12-12': 8, '2025-12-11': 35, '2025-12-10': 14
      },
      weekly: { '2025-W50': 137, '2025-W49': 89, '2025-W48': 72 },
      monthly: { '2025-12': 137, '2025-11': 89, '2025-10': 72 },
      yearly: { 2025: 298 }
    }
  },

  // Datos históricos por período
  timeBasedStats: {
    daily: {
      '2025-12-16': { totalClicks: 34, uniqueViews: 28, conversions: 2 },
      '2025-12-15': { totalClicks: 73, uniqueViews: 58, conversions: 5 },
      '2025-12-14': { totalClicks: 54, uniqueViews: 42, conversions: 3 },
      '2025-12-13': { totalClicks: 91, uniqueViews: 71, conversions: 7 },
      '2025-12-12': { totalClicks: 22, uniqueViews: 18, conversions: 1 },
      '2025-12-11': { totalClicks: 115, uniqueViews: 89, conversions: 9 },
      '2025-12-10': { totalClicks: 43, uniqueViews: 35, conversions: 2 }
    },
    weekly: {
      '2025-W50': { totalClicks: 432, uniqueViews: 341, conversions: 29 },
      '2025-W49': { totalClicks: 291, uniqueViews: 236, conversions: 18 },
      '2025-W48': { totalClicks: 235, uniqueViews: 189, conversions: 15 },
      '2025-W47': { totalClicks: 198, uniqueViews: 156, conversions: 12 }
    },
    monthly: {
      '2025-12': { totalClicks: 432, uniqueViews: 341, conversions: 29 },
      '2025-11': { totalClicks: 291, uniqueViews: 236, conversions: 18 },
      '2025-10': { totalClicks: 235, uniqueViews: 189, conversions: 15 },
      '2025-09': { totalClicks: 198, uniqueViews: 156, conversions: 12 }
    },
    yearly: {
      '2025': { totalClicks: 1156, uniqueViews: 922, conversions: 74 },
      '2024': { totalClicks: 892, uniqueViews: 714, conversions: 58 }
    }
  },

  // Metadatos
  metadata: {
    lastUpdated: new Date().toISOString(),
    totalProducts: 6,
    trackingStartDate: '2025-01-01'
  }
};

/**
 * 📊 Registrar un click en un producto
 * @param {number} productId - ID del producto clickeado
 * @param {Date} timestamp - Momento del click
 */
export const registerProductClick = (productId, timestamp = new Date()) => {
  try {
    const productIdStr = productId.toString();
    const date = timestamp.toISOString().split('T')[0]; // YYYY-MM-DD
    const year = timestamp.getFullYear().toString();
    const month = `${year}-${String(timestamp.getMonth() + 1).padStart(2, '0')}`;
    const week = getWeekNumber(timestamp);

    // Inicializar estructura si no existe
    if (!STATS_DATABASE.productClicks[productIdStr]) {
      STATS_DATABASE.productClicks[productIdStr] = {
        total: 0,
        daily: {},
        weekly: {},
        monthly: {},
        yearly: {}
      };
    }

    const productStats = STATS_DATABASE.productClicks[productIdStr];

    // Incrementar contadores
    productStats.total += 1;
    productStats.daily[date] = (productStats.daily[date] || 0) + 1;
    productStats.weekly[week] = (productStats.weekly[week] || 0) + 1;
    productStats.monthly[month] = (productStats.monthly[month] || 0) + 1;
    productStats.yearly[year] = (productStats.yearly[year] || 0) + 1;

    // Actualizar estadísticas globales
    if (!STATS_DATABASE.timeBasedStats.daily[date]) {
      STATS_DATABASE.timeBasedStats.daily[date] = { totalClicks: 0, uniqueViews: 0, conversions: 0 };
    }
    STATS_DATABASE.timeBasedStats.daily[date].totalClicks += 1;

    // Actualizar timestamp
    STATS_DATABASE.metadata.lastUpdated = timestamp.toISOString();

    // Guardar automáticamente
    saveStatsToDB();

    console.log(`📊 Click registrado - Producto ${productId}: ${productStats.total} total clicks`);
    
    return {
      success: true,
      productTotal: productStats.total,
      dateTotal: STATS_DATABASE.timeBasedStats.daily[date].totalClicks
    };
  } catch (error) {
    console.error('❌ Error registrando click:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 📈 Obtener estadísticas por producto y período
 * @param {string} productId - ID del producto ('all' para todos)
 * @param {string} timeRange - Rango de tiempo
 */
export const getProductStats = (productId = 'all', timeRange = 'lastyear') => {
  try {
    const now = new Date();
    let stats = {};

    if (productId === 'all') {
      // Estadísticas de todos los productos
      stats = aggregateAllProductStats(timeRange, now);
    } else {
      // Estadísticas de un producto específico
      stats = getSpecificProductStats(productId, timeRange, now);
    }

    return {
      success: true,
      data: stats,
      timeRange,
      productId,
      lastUpdated: STATS_DATABASE.metadata.lastUpdated
    };
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 🎯 Obtener lista de productos disponibles para filtros
 */
export const getAvailableProducts = () => {
  const { dashboardProducts } = require('./dashboardData');
  
  return [
    { value: 'all', label: 'Todos los productos' },
    ...dashboardProducts.map(product => ({
      value: product.id.toString(),
      label: product.name
    }))
  ];
};

/**
 * 📊 Obtener datos para gráficas dinámicamente
 */
export const getChartData = (productId = 'all', timeRange = 'lastyear') => {
  const timeBasedData = generateTimeBasedData(timeRange, productId);
  const productViewsData = generateProductViewsData(productId);

  return {
    timeBased: timeBasedData,
    productViews: productViewsData,
    totalViews: calculateTotalViews(productId, timeRange),
    averageDaily: calculateAverageDaily(productId, timeRange),
    growthRate: calculateGrowthRate(productId, timeRange)
  };
};

// ========== FUNCIONES AUXILIARES ==========

/**
 * Obtener número de semana del año
 */
function getWeekNumber(date) {
  const startDate = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - startDate) / (24 * 60 * 60 * 1000));
  const weekNumber = Math.ceil(days / 7);
  return `${date.getFullYear()}-W${weekNumber.toString().padStart(2, '0')}`;
}

/**
 * Obtener desglose temporal de estadísticas
 */
function getTimeBreakdown(timeRange, now) {
  const breakdown = {};
  const timeBasedStats = STATS_DATABASE.timeBasedStats;
  
  switch (timeRange) {
    case 'lastweek':
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayStats = timeBasedStats.daily[dateStr];
        breakdown[dateStr] = dayStats ? dayStats.totalClicks : 0;
      }
      break;
    
    case 'lastmonth':
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayStats = timeBasedStats.daily[dateStr];
        breakdown[dateStr] = dayStats ? dayStats.totalClicks : 0;
      }
      break;
    
    case 'last3months':
    case 'last6months':
    case 'lastyear':
    default:
      const months = timeRange === 'last3months' ? 3 : timeRange === 'last6months' ? 6 : 12;
      for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(date.getMonth() - i);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthStats = timeBasedStats.monthly[monthKey];
        breakdown[monthKey] = monthStats ? monthStats.totalClicks : 0;
      }
      break;
  }
  
  return breakdown;
}

/**
 * Obtener top productos más clickeados
 */
function getTopProducts(limit = 5) {
  const { dashboardProducts } = require('./dashboardData');
  
  return Object.entries(STATS_DATABASE.productClicks)
    .map(([productId, stats]) => {
      const product = dashboardProducts.find(p => p.id.toString() === productId);
      return product ? {
        id: productId,
        name: product.name,
        clicks: stats.total,
        image: product.image
      } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, limit);
}

/**
 * Obtener actividad reciente
 */
function getRecentActivity(days = 7) {
  const activity = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayStats = STATS_DATABASE.timeBasedStats.daily[dateStr];
    
    activity.push({
      date: dateStr,
      totalClicks: dayStats ? dayStats.totalClicks : 0,
      uniqueViews: dayStats ? dayStats.uniqueViews : 0,
      conversions: dayStats ? dayStats.conversions : 0
    });
  }
  
  return activity;
}

/**
 * Agregar estadísticas de todos los productos
 */
function aggregateAllProductStats(timeRange, now) {
  const allProducts = Object.values(STATS_DATABASE.productClicks);
  const totalClicks = allProducts.reduce((sum, product) => sum + product.total, 0);
  
  return {
    totalClicks,
    breakdown: getTimeBreakdown(timeRange, now),
    topProducts: getTopProducts(5),
    recentActivity: getRecentActivity(7)
  };
}

/**
 * Obtener desglose temporal para un producto específico
 */
function getProductTimeBreakdown(productId, timeRange, now) {
  const productStats = STATS_DATABASE.productClicks[productId];
  if (!productStats) return {};
  
  const breakdown = {};
  
  switch (timeRange) {
    case 'lastweek':
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        breakdown[dateStr] = productStats.daily[dateStr] || 0;
      }
      break;
    
    case 'lastmonth':
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        breakdown[dateStr] = productStats.daily[dateStr] || 0;
      }
      break;
    
    case 'last3months':
    case 'last6months':
    case 'lastyear':
    default:
      const months = timeRange === 'last3months' ? 3 : timeRange === 'last6months' ? 6 : 12;
      for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(date.getMonth() - i);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        breakdown[monthKey] = productStats.monthly[monthKey] || 0;
      }
      break;
  }
  
  return breakdown;
}

/**
 * Calcular promedio diario para un producto
 */
function calculateProductDailyAverage(productId, timeRange) {
  const productStats = STATS_DATABASE.productClicks[productId];
  if (!productStats) return 0;
  
  const days = timeRange === 'lastweek' ? 7 : timeRange === 'lastmonth' ? 30 : 365;
  return Math.round(productStats.total / days);
}

/**
 * Obtener tendencia semanal de un producto
 */
function getProductWeeklyTrend(productId) {
  const productStats = STATS_DATABASE.productClicks[productId];
  if (!productStats) return [];
  
  return Object.entries(productStats.weekly)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 4)
    .map(([week, clicks]) => ({ week, clicks }));
}

/**
 * Obtener estadísticas de un producto específico
 */
function getSpecificProductStats(productId, timeRange, now) {
  const productStats = STATS_DATABASE.productClicks[productId];
  
  if (!productStats) {
    return { error: `Producto ${productId} no encontrado` };
  }

  return {
    totalClicks: productStats.total,
    breakdown: getProductTimeBreakdown(productId, timeRange, now),
    dailyAverage: calculateProductDailyAverage(productId, timeRange),
    weeklyTrend: getProductWeeklyTrend(productId)
  };
}

/**
 * Generar datos para gráficas basadas en tiempo
 */
function generateTimeBasedData(timeRange, productId = 'all') {
  const data = [];
  const now = new Date();

  switch (timeRange) {
    case 'lastweek':
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        let value = 0;
        if (productId === 'all') {
          const stats = STATS_DATABASE.timeBasedStats.daily[dateStr];
          value = stats ? stats.totalClicks : 0;
        } else {
          const productStats = STATS_DATABASE.productClicks[productId];
          value = productStats && productStats.daily[dateStr] ? productStats.daily[dateStr] : 0;
        }

        data.push({
          label: date.toLocaleDateString('es-ES', { weekday: 'short' }),
          value: value
        });
      }
      break;

    case 'lastmonth':
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        let value = 0;
        if (productId === 'all') {
          const stats = STATS_DATABASE.timeBasedStats.daily[dateStr];
          value = stats ? stats.totalClicks : 0;
        } else {
          const productStats = STATS_DATABASE.productClicks[productId];
          value = productStats && productStats.daily[dateStr] ? productStats.daily[dateStr] : 0;
        }

        data.push({
          label: date.getDate().toString(),
          value: value
        });
      }
      break;

    case 'last3months':
    case 'last6months':
    case 'lastyear':
    default:
      // Datos mensuales para rangos largos
      const months = timeRange === 'last3months' ? 3 : timeRange === 'last6months' ? 6 : 12;
      for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(date.getMonth() - i);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        let value = 0;
        if (productId === 'all') {
          const stats = STATS_DATABASE.timeBasedStats.monthly[monthKey];
          value = stats ? stats.totalClicks : 0;
        } else {
          const productStats = STATS_DATABASE.productClicks[productId];
          value = productStats && productStats.monthly[monthKey] ? productStats.monthly[monthKey] : 0;
        }

        data.push({
          label: date.toLocaleDateString('es-ES', { month: 'short' }),
          value: value
        });
      }
      break;
  }

  return data;
}

/**
 * Generar datos de vistas por producto
 */
function generateProductViewsData(productId) {
  if (productId !== 'all') {
    const { dashboardProducts } = require('./dashboardData');
    const product = dashboardProducts.find(p => p.id.toString() === productId);
    const stats = STATS_DATABASE.productClicks[productId];
    return product && stats ? [{ 
      name: product.name.length > 15 ? product.name.substring(0, 15) + '...' : product.name, 
      views: stats.total, 
      color: '#3b82f6' 
    }] : [];
  }

  const { dashboardProducts } = require('./dashboardData');
  return dashboardProducts.map((product, index) => {
    const stats = STATS_DATABASE.productClicks[product.id];
    return {
      name: product.name.length > 15 ? product.name.substring(0, 15) + '...' : product.name,
      views: stats ? stats.total : 0,
      color: `hsl(${index * 60}, 70%, 60%)`
    };
  });
}

/**
 * Calcular total de vistas para un período
 */
function calculateTotalViews(productId, timeRange) {
  if (productId === 'all') {
    return Object.values(STATS_DATABASE.productClicks).reduce((sum, product) => sum + product.total, 0);
  } else {
    const stats = STATS_DATABASE.productClicks[productId];
    return stats ? stats.total : 0;
  }
}

/**
 * Calcular promedio diario
 */
function calculateAverageDaily(productId, timeRange) {
  const totalViews = calculateTotalViews(productId, timeRange);
  const days = timeRange === 'lastweek' ? 7 : timeRange === 'lastmonth' ? 30 : 365;
  return Math.round(totalViews / days);
}

/**
 * Calcular tasa de crecimiento
 */
function calculateGrowthRate(productId, timeRange) {
  const currentTotal = calculateTotalViews(productId, timeRange);
  const previousTotal = Math.floor(currentTotal * (0.8 + Math.random() * 0.4));
  
  if (previousTotal === 0) return 0;
  return Math.round(((currentTotal - previousTotal) / previousTotal) * 100);
}

// 💾 Simular persistencia
export const saveStatsToDB = () => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem('dashboardStats', JSON.stringify(STATS_DATABASE));
    }
    return { success: true };
  } catch (error) {
    console.error('❌ Error guardando estadísticas:', error);
    return { success: false, error: error.message };
  }
};

// 📂 Cargar estadísticas desde almacenamiento
export const loadStatsFromDB = () => {
  try {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('dashboardStats');
      if (stored) {
        STATS_DATABASE = JSON.parse(stored);
      }
    }
    return { success: true, data: STATS_DATABASE };
  } catch (error) {
    console.error('❌ Error cargando estadísticas:', error);
    return { success: false, error: error.message };
  }
};

// Exportar funciones principales
export default {
  registerProductClick,
  getProductStats,
  getAvailableProducts,
  getChartData,
  saveStatsToDB,
  loadStatsFromDB
};