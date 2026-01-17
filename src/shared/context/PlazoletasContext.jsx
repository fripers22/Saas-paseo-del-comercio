/**
 * =========================================
 * CONTEXT: Plazoletas Globales
 * =========================================
 * 
 * Provider para compartir datos de plazoletas entre componentes
 * y evitar múltiples llamadas a la API.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadCategoriesFromAPI, CATEGORIES_ARRAY } from '../data/Plazoletas/categories';

const PlazoletasContext = createContext();

export const usePlazoletas = () => {
  const context = useContext(PlazoletasContext);
  if (!context) {
    throw new Error('usePlazoletas debe usarse dentro de PlazoletasProvider');
  }
  return context;
};

export const PlazoletasProvider = ({ children }) => {
  const [plazoletas, setPlazoletas] = useState(CATEGORIES_ARRAY);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchPlazoletas = async () => {
      console.log('\n🔷 [PLAZOLETAS CONTEXT] Cargando plazoletas...');
      try {
        setIsLoading(true);
        const { CATEGORIES_ARRAY: dynamicPlazoletas } = await loadCategoriesFromAPI();
        
        console.log('✅ [PLAZOLETAS CONTEXT] Plazoletas cargadas:', dynamicPlazoletas.length);
        dynamicPlazoletas.forEach((p, idx) => {
          console.log(`  📍 ${idx + 1}. ${p.name}:`, {
            iconoPlaza: p.iconoPlaza,
            imagenFondo: p.imagenFondo
          });
        });
        
        if (isMounted) {
          setPlazoletas(dynamicPlazoletas);
          setError(null);
          console.log('✅ [PLAZOLETAS CONTEXT] Estado actualizado con éxito');
        }
      } catch (err) {
        console.error('❌ [PLAZOLETAS CONTEXT] Error cargando plazoletas:', err);
        if (isMounted) {
          setError(err);
          // Mantener datos estáticos como fallback
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
          console.log('🔷 [PLAZOLETAS CONTEXT] Carga finalizada\n');
        }
      }
    };

    fetchPlazoletas();

    return () => {
      isMounted = false;
    };
  }, []); // Solo ejecutar una vez al montar

  const value = {
    plazoletas,
    isLoading,
    error,
    refetch: async () => {
      const { CATEGORIES_ARRAY: dynamicPlazoletas } = await loadCategoriesFromAPI();
      setPlazoletas(dynamicPlazoletas);
    }
  };

  return (
    <PlazoletasContext.Provider value={value}>
      {children}
    </PlazoletasContext.Provider>
  );
};
