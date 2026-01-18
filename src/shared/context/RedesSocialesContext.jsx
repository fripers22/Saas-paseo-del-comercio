/**
 * =========================================
 * CONTEXT: Redes Sociales Globales
 * =========================================
 * 
 * Provider para compartir datos de redes sociales entre componentes
 * y evitar múltiples llamadas a la API.
 * 
 * @module shared/context/RedesSocialesContext
 * @description Context para manejar redes sociales desde Supabase
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { redesSociales as redesEstaticas } from '../data/RedesSociales/socialData';
import { getAllRedesSociales } from '../data/RedesSociales/service';

const RedesSocialesContext = createContext();

/**
 * Hook para consumir el contexto de redes sociales
 */
export const useRedesSociales = () => {
  const context = useContext(RedesSocialesContext);
  if (!context) {
    throw new Error('useRedesSociales debe usarse dentro de RedesSocialesProvider');
  }
  return context;
};

/**
 * Provider de redes sociales
 */
export const RedesSocialesProvider = ({ children }) => {
  const [redesSociales, setRedesSociales] = useState(redesEstaticas);
  const [isLoading, setIsLoading] = useState(false); // ✅ Cambiar a false
  const [error, setError] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false); // ✅ Nuevo estado
  const loadingRef = React.useRef(false); // 🔒 Prevenir race conditions

  useEffect(() => {
    // ❌ NO cargar automáticamente
  }, []);

  const refetch = async () => {
    // 🔒 Prevenir múltiples llamadas simultáneas
    if (hasLoaded || loadingRef.current) return;
    loadingRef.current = true;
    
    setIsLoading(true);
    try {
      // ✅ Usar servicio centralizado con cache de 7 días
      const data = await getAllRedesSociales();
      
      if (data && data.length > 0) {
        const redesMapeadas = data.map(red => ({
          id: red.id,
          nombre: red.nombre,
          url: red.linkRed,
          urlIcono: red.urlIcono,
          ariaLabel: red.nombre,
          createdAt: red.createdAt
        }));

        setRedesSociales(redesMapeadas);
        setHasLoaded(true);
        setError(null);
      }
    } catch (err) {
      console.error('Error cargando redes sociales:', err);
      setError(err);
      console.warn('Usando datos de redes sociales estáticos como fallback');
    } finally {
      setIsLoading(false);
      loadingRef.current = false; // 🔒 Liberar el lock
    }
  };

  const value = {
    redesSociales,
    isLoading,
    error,
    hasLoaded,
    refetch
  };

  return (
    <RedesSocialesContext.Provider value={value}>
      {children}
    </RedesSocialesContext.Provider>
  );
};

export default RedesSocialesContext;
