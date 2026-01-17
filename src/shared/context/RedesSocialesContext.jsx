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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchRedesSociales = async () => {
      try {
        setIsLoading(true);
        
        // Llamar a la API de redes sociales
        const response = await fetch('/api/redes-sociales/get-all');
        
        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.success && result.data && isMounted) {
          // Mapear datos de la API al formato esperado por el frontend
          const redesMapeadas = result.data.map(red => ({
            id: red.id,
            nombre: red.nombre,
            url: red.linkRed,
            urlIcono: red.urlIcono,
            ariaLabel: red.nombre,
            createdAt: red.createdAt
          }));

          setRedesSociales(redesMapeadas);
          setError(null);
        }
      } catch (err) {
        console.error('Error cargando redes sociales:', err);
        if (isMounted) {
          setError(err);
          // Mantener datos estáticos como fallback
          console.warn('Usando datos de redes sociales estáticos como fallback');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchRedesSociales();

    return () => {
      isMounted = false;
    };
  }, []); // Solo ejecutar una vez al montar

  const value = {
    redesSociales,
    isLoading,
    error,
    refetch: async () => {
      try {
        const response = await fetch('/api/redes-sociales/get-all');
        const result = await response.json();
        
        if (result.success && result.data) {
          const redesMapeadas = result.data.map(red => ({
            id: red.id,
            nombre: red.nombre,
            url: red.linkRed,
            urlIcono: red.urlIcono,
            ariaLabel: red.nombre,
            createdAt: red.createdAt
          }));
          
          setRedesSociales(redesMapeadas);
        }
      } catch (err) {
        console.error('Error al refrescar redes sociales:', err);
        throw err;
      }
    }
  };

  return (
    <RedesSocialesContext.Provider value={value}>
      {children}
    </RedesSocialesContext.Provider>
  );
};

export default RedesSocialesContext;
