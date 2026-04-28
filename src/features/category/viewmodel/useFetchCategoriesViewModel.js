/**
 * useFetchCategoriesViewModel
 */

import { useState, useEffect, useCallback } from 'react';
import fetchCategoriesByStoreUseCase from '../application/use-cases/fetch-categories-by-store.use-case';

export function useFetchCategoriesViewModel(storeId, autoFetch = true) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    if (!storeId) return [];
    setLoading(true);
    setError(null);

    try {
      const result = await fetchCategoriesByStoreUseCase(storeId);
      if (result.success) {
        setCategories(result.categories);
        return result.categories;
      } else {
        setError(result.error);
        return [];
      }
    } catch (err) {
      setError(err.message || 'Error');
      return [];
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    if (autoFetch && storeId) fetchCategories();
  }, [storeId, autoFetch, fetchCategories]);

  return { categories, loading, error, refetch: fetchCategories };
}

export default useFetchCategoriesViewModel;
