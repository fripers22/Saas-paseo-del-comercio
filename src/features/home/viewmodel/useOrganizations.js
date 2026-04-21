/**
 * useOrganizations - Hook de viewmodel para carga de organizaciones
 * 
 * Movido desde: src/features/home/view/pages/HomePage/hooks/useOrganizationsFetch.js
 * Razón: Los hooks de datos deben estar en viewmodel/, no en view/
 * 
 * Responsabilidades:
 * - Cargar lista de organizaciones desde API
 * - Gestionar estado de carga
 * - Exponer organizaciones y loading state
 * 
 * NO hace:
 * - Lógica de negocio
 * - Acceso directo a Supabase
 * - Renderizado de UI
 * 
 * @created Activity #11 Lote 3 - TAREA-02 Sprint 2 (migración)
 */

import { useState, useEffect } from "react";

export function useOrganizations(isUserLoaded, user) {
  const [organizaciones, setOrganizaciones] = useState([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isUserLoaded) {
      return;
    }

    const fetchOrganizations = async () => {
      try {
        setIsLoadingOrgs(true);
        setError(null);
        
        // Obtener todas las organizaciones
        const response = await fetch(`/api/organizaciones?limit=100`);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`HTTP ${response.status}: ${errorData.message}`);
        }
        
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
          setOrganizaciones(result.data);
        } else {
          setOrganizaciones([]);
        }
      } catch (err) {
        console.error('[HOME_ERROR] Error fetching organizaciones:', err);
        setOrganizaciones([]);
        setError(err.message);
      } finally {
        setIsLoadingOrgs(false);
      }
    };

    fetchOrganizations();
  }, [user, isUserLoaded]);

  return { 
    organizaciones, 
    isLoadingOrgs,
    error
  };
}

// Alias para compatibilidad con código existente
export const useOrganizationsFetch = useOrganizations;
