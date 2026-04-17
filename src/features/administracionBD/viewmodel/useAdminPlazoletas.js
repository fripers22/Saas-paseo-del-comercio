/**
 * useAdminPlazoletas - Hook de viewmodel para gestión de plazoletas en admin
 * 
 * Responsabilidades:
 * - Cargar lista de plazoletas
 * - Crear nuevas plazoletas
 * - Actualizar plazoletas existentes
 * - Eliminar plazoletas
 * - Subir imágenes al storage
 * - Gestionar estados de carga
 * 
 * NO hace:
 * - Validación de negocio (eso es del use-case)
 * - Acceso directo a Supabase
 * - Renderizado de UI
 * 
 * @created Activity #11 Lote 3 - TAREA-02 Sprint 2
 */

import { useState, useCallback } from 'react';

export function useAdminPlazoletas() {
  const [plazoletas, setPlazoletas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  /**
   * Cargar lista de plazoletas
   */
  const fetchPlazoletas = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/plazoletas/get-all?include_images=true&only_active=false');
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Error al obtener plazoletas');
      }
      
      setPlazoletas(result.data || []);
      return { success: true, data: result.data };
    } catch (err) {
      console.error('Error cargando plazoletas:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Eliminar una plazoleta
   */
  const deletePlazoleta = useCallback(async (plazoletaId) => {
    setDeleting(plazoletaId);
    setError(null);

    try {
      const response = await fetch(`/api/plazoletas/${plazoletaId}`, {
        method: 'DELETE'
      });
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Error al eliminar plazoleta');
      }
      
      // Recargar lista después de eliminar
      await fetchPlazoletas();
      
      return { success: true };
    } catch (err) {
      console.error('Error eliminando plazoleta:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setDeleting(null);
    }
  }, [fetchPlazoletas]);

  /**
   * Subir imagen al storage
   */
  const uploadImage = useCallback(async (file, tipo) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'plazoletas');
    formData.append('metadata', JSON.stringify({ tipo }));

    try {
      const response = await fetch('/api/imagenes/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error al subir imagen ${tipo}: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || `Error al subir imagen ${tipo}`);
      }

      return { success: true, data: result };
    } catch (err) {
      console.error('Error subiendo imagen:', err);
      return { success: false, error: err.message };
    }
  }, []);

  /**
   * Crear o actualizar plazoleta
   */
  const savePlazoleta = useCallback(async (plazoletaData, editingId = null) => {
    setSubmitting(true);
    setError(null);

    const isEditing = !!editingId;

    try {
      const response = await fetch(
        isEditing ? `/api/plazoletas/${editingId}` : '/api/plazoletas/create',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(plazoletaData)
        }
      );

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Error al guardar plazoleta');
      }

      return { success: true, data: result };
    } catch (err) {
      console.error('Error guardando plazoleta:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setSubmitting(false);
    }
  }, []);

  return {
    plazoletas,
    loading,
    submitting,
    deleting,
    error,
    fetchPlazoletas,
    deletePlazoleta,
    uploadImage,
    savePlazoleta,
  };
}
