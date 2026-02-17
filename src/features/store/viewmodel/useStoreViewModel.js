import { useState, useEffect, useMemo } from 'react';
import { getStoreById } from '../../../shared/data/BannerTienda';
import { getProductsByStore } from '../../../shared/data/CardsProductos';

/**
 * useStoreViewModel - ViewModel para la página de tienda individual
 * Maneja la lógica de obtener datos de tienda y sus productos desde Supabase
 * 
 * Loguea información sobre:
 * - Estado del cache del servidor (HIT/MISS)
 * - Cantidad de productos cargados
 */
const useStoreViewModel = (storeId, categoryType = 'technology') => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [store, setStore] = useState(null);
  const [storeProducts, setStoreProducts] = useState([]);
  const [cacheStatus, setCacheStatus] = useState(null);

  // Cargar datos de la tienda y sus productos desde Supabase
  useEffect(() => {
    // Verificar que storeId sea válido antes de hacer fetch
    if (!storeId || isNaN(storeId)) {
      setIsLoading(false);
      setError('ID de tienda inválido');
      setStore(null);
      setStoreProducts([]);
      return;
    }

    const loadStoreData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Cargar tienda y productos en paralelo
        const startTime = performance.now();
        
        const [storeResponse, productsResponse] = await Promise.all([
          fetch(`/api/tiendas/${storeId}`),
          fetch('/api/cardsproductos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ storeId })
          })
        ]);

        const storeData = await storeResponse.json();
        const productsData = await productsResponse.json();
        const endTime = performance.now();
        const responseTime = (endTime - startTime).toFixed(0);

        // Guardar información de cache en estado
        const storeStatus = storeData._cacheStatus || 'UNKNOWN';
        const productsStatus = productsData._cacheStatus || 'UNKNOWN';
        
        setCacheStatus({ store: storeStatus, products: productsStatus, responseTime });

        if (storeData.success && storeData.store) {
          setStore(storeData.store);
        } else {
          setError('Tienda no encontrada');
          setStore(null);
          setStoreProducts([]);
          return;
        }

        if (productsData.success && Array.isArray(productsData.products)) {
          setStoreProducts(productsData.products);
        }
      } catch (err) {
        console.error('Error al cargar datos de tienda:', err);
        setError('Error al cargar datos de tienda');
        setStore(null);
        setStoreProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoreData();
  }, [storeId]);

  // Productos destacados (primeros 6)
  const featuredProducts = useMemo(() => {
    return storeProducts.slice(0, 6);
  }, [storeProducts]);

  return {
    store,
    products: storeProducts,
    featuredProducts,
    isLoading,
    error,
    cacheStatus,
  };
};

export default useStoreViewModel;