import { useState, useEffect } from 'react';
import { MOCK_ORGANIZATIONS, MOCK_STORES } from '../../../shared/data/organizaciones';

/**
 * Detecta el breakpoint actual y retorna items por página
 * Desktop (>=1200px): 9 items (3x3)
 * Tablet (768-1199px): 8 items (2x4)
 * Mobile (<768px): 4 items (2x2)
 */
function getItemsPerPage() {
  if (typeof window === 'undefined') return 9; // SSR fallback
  
  const width = window.innerWidth;
  if (width >= 1200) return 9;   // 3x3 grid
  if (width >= 768) return 8;    // 2x4 grid
  return 4;                       // 2x2 grid
}

/**
 * Hook custom para la lógica de la vista de Organización
 * @param {string} organizationId - ID de la organización
 * @returns {Object} - Datos y funciones de la organización
 */
export function useOrganizationViewModel(organizationId) {
  const [organization, setOrganization] = useState(null);
  const [stores, setStores] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(9);

  useEffect(() => {
    // Simular delay de carga
    const timer = setTimeout(() => {
      try {
        // Obtener organización
        const org = MOCK_ORGANIZATIONS[organizationId];
        if (!org) {
          throw new Error(`Organización ${organizationId} no encontrada`);
        }

        // Obtener tiendas
        const allStores = MOCK_STORES[organizationId] || [];

        setOrganization(org);
        setStores(allStores);
        setError(null);
        
        // Detectar items por página según breakpoint
        setItemsPerPage(getItemsPerPage());
      } catch (err) {
        setError(err.message);
        setOrganization(null);
        setStores([]);
      } finally {
        setLoading(false);
      }
    }, 500); // Simular latencia de red

    return () => clearTimeout(timer);
  }, [organizationId]);

  // Listener para cambios de ventana (responsive)
  useEffect(() => {
    const handleResize = () => {
      setItemsPerPage(getItemsPerPage());
      // Reset a página 1 si el cambio de breakpoint afecta la paginación
      setCurrentPage(1);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Calcular tiendas para la página actual
  const totalPages = Math.ceil(stores.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentStores = stores.slice(startIndex, endIndex);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToNextPage = () => {
    goToPage(currentPage + 1);
  };

  const goToPreviousPage = () => {
    goToPage(currentPage - 1);
  };

  return {
    organization,
    stores: currentStores,
    allStores: stores,
    currentPage,
    totalPages,
    loading,
    error,
    goToPage,
    goToNextPage,
    goToPreviousPage
  };
}
