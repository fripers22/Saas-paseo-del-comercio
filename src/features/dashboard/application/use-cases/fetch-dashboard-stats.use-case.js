/**
 * Fetch Dashboard Stats Use Case
 */

export async function fetchDashboardStatsUseCase(storeId, dashboardRepository) {
  try {
    if (!storeId) {
      return {
        success: false,
        error: 'Store ID requerido',
        stats: null
      };
    }

    const stats = await dashboardRepository.getStatsByStoreId(storeId);

    return {
      success: true,
      stats,
      message: 'Estadísticas obtenidas'
    };
  } catch (error) {
    console.error('❌ Error en fetchDashboardStatsUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al obtener estadísticas',
      stats: null
    };
  }
}

export default fetchDashboardStatsUseCase;
