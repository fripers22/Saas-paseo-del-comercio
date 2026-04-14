/**
 * useFetchCatalogViewModel
 */

import { useState, useEffect, useCallback } from 'react';
import fetchCatalogUseCase from '../application/use-cases/fetch-catalog.use-case';

export function useFetchCatalogViewModel(storeId, autoFetch = true) {
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCatalog = useCallback(async () => {
    if (!storeId) return null;
    setLoading(true);
    setError(null);

    try {
      const result = await fetchCatalogUseCase(storeId);
      if (result.success) {
        setCatalog(result.catalog);
        return result.catalog;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(err.message || 'Error');
      return null;
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    if (autoFetch && storeId) fetchCatalog();
  }, [storeId, autoFetch, fetchCatalog]);

  return { catalog, loading, error, refetch: fetchCatalog };
}

export default useFetchCatalogViewModel;
