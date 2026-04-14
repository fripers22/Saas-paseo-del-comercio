/**
 * useFetchProductsViewModel
 * Hook para obtener productos de una tienda
 */

import { useState, useEffect, useCallback } from 'react';
import fetchProductsByStoreUseCase from '../application/use-cases/fetch-products-by-store.use-case';

export function useFetchProductsViewModel(storeId, autoFetch = true) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    if (!storeId) {
      setError('Store ID no disponible');
      return [];
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchProductsByStoreUseCase(storeId);

      if (result.success) {
        setProducts(result.products);
        return result.products;
      } else {
        setError(result.error);
        return [];
      }
    } catch (err) {
      const errorMessage = err.message || 'Error al obtener productos';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    if (autoFetch && storeId) {
      fetchProducts();
    }
  }, [storeId, autoFetch, fetchProducts]);

  return {
    products,
    loading,
    error,
    refetch: fetchProducts
  };
}

export default useFetchProductsViewModel;
