/**
 * =========================================
 * CUSTOM HOOK: useMutationWithCache
 * =========================================
 * 
 * Hook para manejar mutaciones API con invalidación automática de caché
 * Limpia el caché quando recibe el header 'X-Invalidate-Cache' de la API
 * 
 * @module shared/hooks/useMutationWithCache
 * @description Hook para mutaciones que requieren invalidación de caché
 * @author Comercio en Santander
 * @created 2026-02-13
 * 
 * @example
 * const { mutate, isLoading, error } = useMutationWithCache();
 * 
 * const handleCreate = async () => {
 *   const result = await mutate(async () => {
 *     return fetch('/api/contactos-empresa/create', {
 *       method: 'POST',
 *       headers: { 'Content-Type': 'application/json' },
 *       body: JSON.stringify({ nombre: '...' })
 *     });
 *   });
 *   
 *   if (result.success) {
 *     // El caché ya fue limpiado automáticamente
 *     showNotification('Creado exitosamente');
 *   }
 * };
 */

import { useState, useCallback } from 'react';
import {
  clearContactosCache,
  clearRedesSocialesCache,
  clearFooterCache,
} from '../utils/cacheInvalidation';

/**
 * Custom hook para mutaciones con invalidación de caché
 * @param {Object} options - Opciones del hook
 * @param {boolean} options.autoInvalidate - Invalidar automáticamente en base a headers (default: true)
 * @param {boolean} options.verbose - Registrar logs (default: true)
 * @returns {Object} {mutate, isLoading, error, clearError}
 */
export const useMutationWithCache = (options = {}) => {
  const { autoInvalidate = true, verbose = true } = options;
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const mutate = useCallback(
    async (mutationFn) => {
      setIsLoading(true);
      setError(null);

      try {
        // 1. Ejecutar la mutación
        const response = await mutationFn();

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        // 2. Parsear respuesta
        const data = await response.json();

        // 3. Invalidar caché si el servidor lo solicita
        if (autoInvalidate) {
          const cacheHeader = response.headers.get('X-Invalidate-Cache');

          if (cacheHeader) {
            if (verbose) {
              console.log(`🔄 [useMutationWithCache] Invalidando caché: ${cacheHeader}`);
            }

            if (cacheHeader === 'contactos') {
              clearContactosCache();
            } else if (cacheHeader === 'redes') {
              clearRedesSocialesCache();
            } else if (cacheHeader === 'all') {
              clearFooterCache();
            }
          }
        }

        // 4. Retornar datos
        if (verbose) {
          console.log('✅ [useMutationWithCache] Mutación exitosa');
        }

        setIsLoading(false);
        return data;
      } catch (err) {
        const errorMessage = err.message || 'Error desconocido en mutación';
        setError(errorMessage);

        if (verbose) {
          console.error('❌ [useMutationWithCache] Error:', errorMessage);
        }

        setIsLoading(false);
        throw err;
      }
    },
    [autoInvalidate, verbose]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    mutate,
    isLoading,
    error,
    clearError,
  };
};

export default useMutationWithCache;
