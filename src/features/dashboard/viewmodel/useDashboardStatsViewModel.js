/**
 * useDashboardStatsViewModel
 * Hook para obtener estadísticas del dashboard
 */

import { useState, useEffect, useCallback } from 'react';
import fetchDashboardStatsUseCase from '../application/use-cases/fetch-dashboard-stats.use-case';

export function useDashboardStatsViewModel(storeId, autoFetch = true) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    if (!storeId) {
      setError('Store ID no disponible');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchDashboardStatsUseCase(storeId);

      if (result.success) {
        setStats(result.stats);
        return result.stats;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      const errorMessage = err.message || 'Error al obtener estadísticas';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    if (autoFetch && storeId) {
      fetchStats();
    }
  }, [storeId, autoFetch, fetchStats]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats
  };
}

export default useDashboardStatsViewModel;
