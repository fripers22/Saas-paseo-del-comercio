/**
 * useCreateStoreViewModel
 * Hook que expone la lógica de crear tienda
 * - Coordina entre View y Application Layer
 * - NO accede directamente a Supabase
 */

import { useState, useCallback } from 'react';
import createStoreUseCase from '../application/use-cases/create-store.use-case';

export function useCreateStoreViewModel() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const createStore = useCallback(async (storeData) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await createStoreUseCase(storeData);

      if (result.success) {
        setSuccess(true);
        return result;
      } else {
        setError(result.error);
        return result;
      }
    } catch (err) {
      const errorMessage = err.message || 'Error al crear tienda';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createStore,
    loading,
    error,
    success,
    reset: useCallback(() => {
      setError(null);
      setSuccess(false);
    }, [])
  };
}

export default useCreateStoreViewModel;
