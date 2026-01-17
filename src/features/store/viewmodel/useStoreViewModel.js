import { useState, useEffect, useMemo } from 'react';
import { getStoreById } from '../../../shared/data/BannerTienda';
import { getProductsByStore } from '../../../shared/data/CardsProductos';

/**
 * useStoreViewModel - ViewModel para la página de tienda individual
 * Maneja la lógica de obtener datos de tienda y sus productos desde Supabase
 */
const useStoreViewModel = (storeId, categoryType = 'technology') => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [store, setStore] = useState(null);
  const [storeProducts, setStoreProducts] = useState([]);

  // Cargar datos de la tienda y sus productos desde Supabase
  useEffect(() => {
    const loadStoreData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Cargar tienda y productos en paralelo
        const [storeData, productsData] = await Promise.all([
          getStoreById(storeId),
          getProductsByStore(storeId)
        ]);

        if (!storeData) {
          setError('Tienda no encontrada');
          setStore(null);
          setStoreProducts([]);
        } else {
          setStore(storeData);
          setStoreProducts(productsData);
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

    if (storeId) {
      loadStoreData();
    }
  }, [storeId]);

  }, [storeId]);

  // Productos destacados (primeros 3)
  const featuredProducts = useMemo(() => {
    return storeProducts.slice(0, 3);
  }, [storeProducts]);

  return {
    store,
    products: storeProducts,
    featuredProducts,
    isLoading,
    error,
  };
};

export default useStoreViewModel;