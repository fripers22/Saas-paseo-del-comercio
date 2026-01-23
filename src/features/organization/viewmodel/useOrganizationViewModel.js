import { useState, useEffect } from "react";
import {
  fetchOrganization,
  fetchOrganizationStores,
} from "../../../services/organizationService";

/**
 * Transforma los datos de la API al formato esperado por el frontend
 * @param {Object} apiData - Datos de la organización desde la API
 * @returns {Object} Datos transformados al formato frontend
 */
function transformOrganizationData(apiData) {
  if (!apiData) return null;

  console.log("🔄 Transformando datos de API a formato frontend:", {
    datosEntrada: apiData,
    banner: apiData.banner,
    logo: apiData.logo,
    tieneSocialMedia: !!apiData.socialMedia,
  });

  const transformed = {
    id: apiData.id?.toString() || "",
    name: apiData.name || "Organización sin nombre",
    description: apiData.description || "Descripción no disponible",
    bannerImage: apiData.banner || "/assets/backgrounds/default-banner.jpg",
    logoImage: apiData.logo || "/assets/StoreLogos/default-logo.svg",
    socialMedia: apiData.socialMedia || [],
    // Mantener propiedades adicionales de la API por compatibilidad
    ...apiData,
  };

  console.log("✅ Datos transformados:", {
    bannerImage: transformed.bannerImage,
    logoImage: transformed.logoImage,
    socialMediaCount: transformed.socialMedia?.length,
  });

  return transformed;
}

/**
 * Detecta el breakpoint actual y retorna items por página
 * Desktop (>=1200px): 9 items (3x3)
 * Tablet (768-1199px): 8 items (2x4)
 * Mobile (<768px): 4 items (2x2)
 */
function getItemsPerPage() {
  if (typeof window === "undefined") return 9; // SSR fallback

  const width = window.innerWidth;
  if (width >= 1200) return 9; // 3x3 grid
  if (width >= 768) return 8; // 2x4 grid
  return 4; // 2x2 grid
}

/**
 * Hook custom para la lógica de la vista de Organización
 * @param {string} organizationId - ID o slug de la organización
 * @returns {Object} - Datos y funciones de la organización
 */
export function useOrganizationViewModel(organizationId) {
  const [organization, setOrganization] = useState(null);
  const [stores, setStores] = useState([]);
  const [allStores, setAllStores] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!organizationId) {
        if (isMounted) {
          setError("ID de organización no proporcionado");
          setLoading(false);
        }
        return;
      }

      try {
        if (isMounted) {
          setLoading(true);
          setError(null);
          setNotFound(false);
        }

        // 1. Obtener organización desde la API
        console.log(`🔍 Fetching organization with ID: ${organizationId}`);
        const orgData = await fetchOrganization(organizationId);

        console.log("📥 Datos de organización desde API:", {
          organizationId,
          orgData,
          tieneBanner: !!orgData?.banner,
          tieneLogo: !!orgData?.logo,
          bannerUrl: orgData?.banner,
          logoUrl: orgData?.logo,
        });

        // 2. Obtener todas las tiendas de la organización
        const storesResponse = await fetchOrganizationStores(organizationId, {
          page: 1,
          limit: 100, // Obtener todas para paginación en el frontend
        });

        const storesData = storesResponse.stores;

        if (isMounted) {
          // Transformar datos de la API al formato frontend
          const transformedOrgData = transformOrganizationData(orgData);
          console.log(
            "🎯 Organización lista para frontend:",
            transformedOrgData,
          );
          setOrganization(transformedOrgData);
          setAllStores(storesData);
          setStores(storesData); // Inicialmente mostrar todas
          setError(null);

          // Calcular paginación inicial
          const calculatedItemsPerPage = getItemsPerPage();
          setItemsPerPage(calculatedItemsPerPage);
          setTotalPages(Math.ceil(storesData.length / calculatedItemsPerPage));

          // Establecer página 1
          updateStoresForPage(1, storesData, calculatedItemsPerPage);
          setLoading(false);
        }
      } catch (err) {
        console.error("❌ Error en loadData del viewmodel:", {
          message: err.message,
          statusCode: err.statusCode,
          organizationId,
          stack: err.stack,
          isNotFoundError:
            err.statusCode === 404 ||
            err.message?.toLowerCase().includes("no encontrad") ||
            err.message?.toLowerCase().includes("no se encontr") ||
            err.message?.toLowerCase().includes("not found") ||
            err.message?.toLowerCase().includes("404"),
        });

        if (isMounted) {
          // Enhanced 404 detection with more properties
          const isNotFound =
            err.statusCode === 404 ||
            err.status === 404 ||
            err.code === 404 ||
            err.response?.status === 404 ||
            (typeof err.message === "string" &&
              (err.message.toLowerCase().includes("no encontrad") ||
                err.message.toLowerCase().includes("no se encontr") ||
                err.message.toLowerCase().includes("not found") ||
                err.message.toLowerCase().includes("404"))) ||
            (err.apiResponse?.message &&
              typeof err.apiResponse.message === "string" &&
              (err.apiResponse.message.toLowerCase().includes("no encontrad") ||
                err.apiResponse.message
                  .toLowerCase()
                  .includes("no se encontr") ||
                err.apiResponse.message.toLowerCase().includes("not found") ||
                err.apiResponse.message.toLowerCase().includes("404")));

          // For 404 errors, set notFound immediately but don't set error to prevent flash
          if (isNotFound) {
            // Set loading false first to prevent loading flash
            setLoading(false);
            setNotFound(true);
            setError(null); // Don't show error for 404s
            setOrganization(null);
            setStores([]);
            setAllStores([]);
          } else {
            // For non-404 errors, show error as usual
            setLoading(false);
            setError(err);
            setOrganization(null);
            setStores([]);
            setAllStores([]);
          }
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [organizationId]);

  // Listener para cambios de ventana (responsive)
  useEffect(() => {
    const handleResize = () => {
      const newItemsPerPage = getItemsPerPage();
      setItemsPerPage(newItemsPerPage);

      // Recalcular paginación
      const newTotalPages = Math.ceil(allStores.length / newItemsPerPage);
      setTotalPages(newTotalPages);

      // Ajustar página actual si es necesario
      let newPage = currentPage;
      if (currentPage > newTotalPages && newTotalPages > 0) {
        newPage = newTotalPages;
        setCurrentPage(newPage);
      }

      // Actualizar tiendas visibles
      updateStoresForPage(newPage, allStores, newItemsPerPage);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [allStores, currentPage]);

  // Función para actualizar tiendas según página
  const updateStoresForPage = (page, storesArray, perPage) => {
    const startIndex = (page - 1) * perPage;
    const endIndex = startIndex + perPage;
    const pageStores = storesArray.slice(startIndex, endIndex);
    setStores(pageStores);
  };

  // Calcular tiendas para la página actual
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      updateStoresForPage(page, allStores, itemsPerPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToNextPage = () => {
    goToPage(currentPage + 1);
  };

  const goToPreviousPage = () => {
    goToPage(currentPage - 1);
  };

  // Función para recargar datos
  const reloadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const orgData = await fetchOrganization(organizationId);
      console.log("🔄 reloadData - Datos de organización desde API:", {
        organizationId,
        orgData,
        bannerUrl: orgData?.banner,
        logoUrl: orgData?.logo,
      });

      const storesResponse = await fetchOrganizationStores(organizationId, {
        page: 1,
        limit: 100,
      });

      const storesData = storesResponse.stores;

      const transformedOrg = transformOrganizationData(orgData);
      console.log("🔄 reloadData - Organización transformada:", transformedOrg);
      setOrganization(transformedOrg);
      setAllStores(storesData);

      const calculatedItemsPerPage = getItemsPerPage();
      setItemsPerPage(calculatedItemsPerPage);
      setTotalPages(Math.ceil(storesData.length / calculatedItemsPerPage));

      // Reset a página 1
      setCurrentPage(1);
      updateStoresForPage(1, storesData, calculatedItemsPerPage);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    // Datos
    organization,
    stores,
    allStores,

    // Paginación
    currentPage,
    totalPages,
    itemsPerPage,

    // Estados
    loading,
    error,
    notFound,

    // Funciones
    goToPage,
    goToNextPage,
    goToPreviousPage,
    reloadData,

    // Información adicional
    hasStores: allStores.length > 0,
    totalStores: allStores.length,
    canGoPrevious: currentPage > 1,
    canGoNext: currentPage < totalPages,
  };
}
