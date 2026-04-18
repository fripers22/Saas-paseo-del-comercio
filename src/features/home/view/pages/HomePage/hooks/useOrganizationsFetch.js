/**
 * DEPRECATED: Este archivo ha sido movido a viewmodel
 * 
 * @deprecated Usar src/features/home/viewmodel/useOrganizations.js
 * @migrated Activity #11 Lote 3 - TAREA-02 Sprint 2
 * 
 * Hook para cargar organizaciones de la API
 * IMPORTANTE: Este archivo se mantiene solo para compatibilidad temporal
 * TODO: Eliminar después de confirmar que ningún archivo lo importa directamente
 */
import { useState, useEffect } from "react";

export const useOrganizationsFetch = (isUserLoaded, user) => {
  const [organizaciones, setOrganizaciones] = useState([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);

  useEffect(() => {
    if (!isUserLoaded) {
      return;
    }

    const fetchOrganizations = async () => {
      try {
        setIsLoadingOrgs(true);
        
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
      } catch (error) {
        console.error('[HOME_ERROR] Error fetching organizaciones:', error);
        setOrganizaciones([]);
      } finally {
        setIsLoadingOrgs(false);
      }
    };

    fetchOrganizations();
  }, [user, isUserLoaded]);

  return { organizaciones, isLoadingOrgs };
};
