/**
 * useAdminProducts - Hook de viewmodel para gestión de productos en admin
 * 
 * Responsabilidades:
 * - Cargar lista de tiendas disponibles
 * - Crear nuevos productos
 * - Gestionar estados de carga y envío
 * 
 * NO hace:
 * - Validación de negocio (eso es del use-case)
 * - Acceso directo a Supabase
 * - Renderizado de UI
 * 
 * @created Activity #11 Lote 3 - TAREA-02 Sprint 2
 */

import { useState, useEffect, useCallback } from 'react';

export function useAdminProducts() {
  const [tiendas, setTiendas] = useState([]);
  const [loadingTiendas, setLoadingTiendas] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Cargar lista de tiendas
   */
  const loadTiendas = useCallback(async () => {
    setLoadingTiendas(true);
    setError(null);

    try {
      const response = await fetch('/api/tiendas');
      
      if (!response.ok) {
        throw new Error('Error al cargar tiendas');
      }

      const data = await response.json();
      setTiendas(data.tiendas || []);
    } catch (err) {
      console.error('Error cargando tiendas:', err);
      setError(err.message);
      setTiendas([]);
    } finally {
      setLoadingTiendas(false);
    }
  }, []);

  /**
   * Crear nuevo producto
   */
  const createProduct = useCallback(async (productData) => {
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/productos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al crear producto');
      }

      const result = await response.json();
      return { success: true, data: result };
    } catch (err) {
      console.error('Error creando producto:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setSubmitting(false);
    }
  }, []);

  /**
   * Cargar tiendas al montar
   */
  useEffect(() => {
    loadTiendas();
  }, [loadTiendas]);

  return {
    tiendas,
    loadingTiendas,
    submitting,
    error,
    loadTiendas,
    createProduct,
  };
}
