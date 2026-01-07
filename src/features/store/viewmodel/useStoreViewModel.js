import { useState, useEffect, useMemo } from 'react';
import { 
  getStoreById, 
  getStoresByCategory,
  getProductsByCategory 
} from '../../../shared/data/data';

/**
 * useStoreViewModel - ViewModel para la página de tienda individual
 * Maneja la lógica de obtener datos de tienda y sus productos
 */
const useStoreViewModel = (storeId, categoryType = 'technology') => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mapeo de tipos de categoría a nombres válidos para getStoresByCategory
  const categoryMap = {
    'technology': 'tech',
    'tech': 'tech',
    'food': 'food',
    'fashion': 'fashion',
    'automotive': 'automotive',
    'toys': 'toys',
    'beauty': 'beauty',
    'sports': 'sports',
    'home': 'home',
    'health': 'health',
    'services': 'services',
    'professional': 'professional',
  };

  // Obtener datos de la tienda desde el módulo centralizado
  const store = useMemo(() => {
    // Obtener todas las tiendas de la categoría
    const categoryKey = categoryMap[categoryType] || 'tech';
    const categoryStores = getStoresByCategory(categoryKey);
    
    // Buscar la tienda por ID (puede ser número o string)
    const foundStore = categoryStores.find(s => s.id == storeId);
    
    return foundStore || null;
  }, [storeId, categoryType]);

  // Obtener productos de la categoría
  const storeProducts = useMemo(() => {
    const categoryKey = categoryMap[categoryType] || 'tech';
    const allProducts = getProductsByCategory(categoryKey);
    
    // Filtrar productos por storeId si existe el campo
    const filteredProducts = allProducts.filter(p => 
      p.storeId == storeId || p.store?.id == storeId || p.id
    );
    
    // Si no hay productos filtrados por tienda, devolver algunos productos de la categoría
    return filteredProducts.length > 0 ? filteredProducts : allProducts.slice(0, 6);
  }, [storeId, categoryType]);

  // Productos destacados (primeros 3)
  const featuredProducts = useMemo(() => {
    return storeProducts.slice(0, 3);
  }, [storeProducts]);

  // Simular carga inicial
  useEffect(() => {
    setIsLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [storeId, categoryType]);

  return {
    store,
    products: storeProducts,
    featuredProducts,
    isLoading,
    error: !store && !isLoading ? 'Tienda no encontrada' : null,
  };
};

export default useStoreViewModel;