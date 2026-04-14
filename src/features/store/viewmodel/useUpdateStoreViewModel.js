/**
 * useFetchStoreViewModel
 * Hook que expone la lógica de obtener tienda del usuario
 */

import { useState, useEffect, useCallback } from 'react';
import fetchStoreByUserUseCase from '../application/use-cases/fetch-store-by-user.use-case';

export function useFetchStoreViewModel(userId, autoFetch = true) {
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStore = useCallback(async () => {
    if (!userId) {
      setError('Usuario no disponible');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchStoreByUserUseCase(userId);

      if (result.success) {
        setStore(result.store);
        return result.store;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      const errorMessage = err.message || 'Error al obtener tienda';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (autoFetch && userId) {
      fetchStore();
    }
  }, [userId, autoFetch, fetchStore]);

  return {
    store,
    loading,
    error,
    refetch: fetchStore
  };
}

export default useFetchStoreViewModel;
