
"use client";
// Agrega clase especial al body solo en /plazoleta/artesanias para ocultar el back-btn en mobile
import { useRouter } from "next/router";

/**
 * Category Page Component
 *
 * Main page for displaying category content including stores catalog and products grid.
 * Handles product pagination, modal display, and navigation between floors.
 * Integrates with category viewmodel for data management and business logic.
 *
 * @param {Object} props - Component props
 * @param {string} props.categoryName - Override category name (optional, uses URL params otherwise)
 * @param {string} props.categoryIcon - Override category icon (optional, uses URL params otherwise)
 * @param {Function} props.onBack - Optional callback when back button is clicked
 */

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "../../../../lib/navigation";
import { useCategoryViewModel } from "../../viewmodel/useCategoryViewModel";
import Header from "../../../../shared/components/Header";
import CategoryHeader from "../components/CategoryHeader";
import StoresCatalog from "../components/StoresCatalog";
import ProductsGrid from "../components/ProductsGrid";
import CategoryPlazaSlider from "../components/CategoryPlazaSlider";
// Importar Context de Plazoletas para datos dinámicos
import { usePlazoletas } from "../../../../shared/context/PlazoletasContext";
import { mapCategoriesToPlazas } from "../../../../shared/data/Plazoletas/categoryIcons";
import { ProductDetailModal, useProductModal } from "../../../products";
import Footer from "../../../../shared/components/Footer";
// CSS importado en _app.jsx

const PRODUCTS_PER_PAGE_DESKTOP = 12; // 4x3 grid
const PRODUCTS_PER_PAGE_MOBILE = 6; // 2x3 grid
const DEBUG_LOGS = process.env.NEXT_PUBLIC_DEBUG_LOGS === 'true';

export function CategoryPage({
  categoryName: propCategoryName,
  categoryIcon: propCategoryIcon,
  onBack,
}) {
  const params = useParams();
  const router = typeof window !== 'undefined' ? require('next/router').useRouter() : { asPath: '' };
    // Efecto para agregar clase al body en cualquier /plazoleta/*
    useEffect(() => {
      if (typeof window === 'undefined') return;
      const isPlazoleta = router?.asPath?.startsWith('/plazoleta/');
      if (isPlazoleta) {
        document.body.classList.add('plazoleta-page');
      } else {
        document.body.classList.remove('plazoleta-page');
      }
      return () => {
        document.body.classList.remove('plazoleta-page');
      };
    }, [router?.asPath]);
  const categoryId = params.plazoletaId || params.categoryId; // Soportar ambos nombres
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [forceRefresh, setForceRefresh] = useState(0); // Trigger para forzar recarga

  // Hook del modal de productos avanzado
  const { isModalOpen, selectedProduct, openProductModal, closeProductModal } =
    useProductModal();

  // Obtener plazoletas dinámicamente desde Context
  const {
    plazoletas,
    loading: plazoletasLoading,
    refetch: refetchPlazoletas,
    hasLoaded,
  } = usePlazoletas();

  // ✅ Cargar plazoletas si no están cargadas (necesario para vista directa)
  useEffect(() => {
    if (!hasLoaded) {
      refetchPlazoletas();
    }
  }, [hasLoaded, refetchPlazoletas]);

  // ✅ Forzar recarga de plazoletas cuando cambia el categoryId o refresh (fix para navegación hacia atrás)
  useEffect(() => {
    if (categoryId && hasLoaded) {
      // Force refresh to get fresh images when category changes
      refetchPlazoletas(true); // force=true para bypass cache
    }
  }, [categoryId, params.refresh]); // Ejecutar cuando cambia el categoryId o refresh

  // ✅ IMPORTANTE: Invalidar cache de productos cuando se llega a plazoletas
  // Esto asegura que productos eliminados NO aparezcan
  useEffect(() => {
    if (categoryId) {
      if (DEBUG_LOGS) {
        console.log('🔥 [CategoryPage] Invalidando cache de productos al entrar a plazoleta...');
      }
      // Invalidar TODO el cache de productos para asegurar datos frescos
      fetch('/api/cardsproductos?invalidate=true', { method: 'POST' })
        .then(res => res.json())
        .then(data => {
          if (DEBUG_LOGS) {
            console.log('✅ [CategoryPage] Cache de productos invalidado:', data);
          }
          // Trigger refresh para que useCategoryViewModel vuelva a cargar
          setForceRefresh(prev => prev + 1);
        })
        .catch(err => {
          if (DEBUG_LOGS) {
            console.warn('⚠️ [CategoryPage] Error invalidando cache:', err);
          }
        });
    }
  }, [categoryId]); // Ejecutar cuando cambia de plazoleta
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Scroll al inicio cuando cambia la categoría
  useEffect(() => {
    // Usar setTimeout para asegurar que se ejecute después del render
    const timer = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 0);

    return () => clearTimeout(timer);
  }, [categoryId]);

  // Buscar configuración dinámica de la plazoleta desde Context
  const currentPlazoleta = plazoletas.find((p) => p.slug === categoryId);
  const categoryName =
    currentPlazoleta?.name || propCategoryName || "Categoría";
  const categoryIcon = currentPlazoleta?.iconoPlaza || propCategoryIcon || "🛒";
  const categoryBackgroundImage = currentPlazoleta?.imagenFondo || "";
  const categoryProductsBackground =
    currentPlazoleta?.productsBackgroundImage || "";

  const {
    stores,
    products,
    featuredProducts,
    selectedStore,
    isFood,
    handleStoreSelect,
    handleProductClick,
    formatPrice,
  } = useCategoryViewModel(categoryName, categoryIcon, forceRefresh);

  // Modificar handleProductClick para pasar el objeto completo
  const handleProductClickWithId = (product) => {
    // ✅ Pasar objeto completo en lugar de solo el ID para evitar llamada adicional a API
    openProductModal(product);
  };

  // Volver al home
  const onBackClick = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/", { state: { skipIntro: true } });
    }
  };

  // Cambiar de página
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    // Scroll suave hacia el grid de productos
    const productsSection = document.querySelector(".products-grid-section");
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Ya no necesitamos el adaptador porque el modal hace su propia consulta

  // Función helper para encontrar tienda flexiblemente
  const findStoreForProduct = (product, storesList) => {
    if (!product || typeof product !== "object" || !storesList) return null;

    const possibleStoreIdFields = [
      "storeId",
      "tiendaId",
      "tienda_id",
      "store_id",
      "tiendaId",
      "tienda",
    ];

    // Buscar en todos los campos posibles
    for (const field of possibleStoreIdFields) {
      const storeId = product[field];
      if (storeId) {
        const store = storesList.find(
          (s) =>
            String(s.id) === String(storeId) ||
            String(s.id) === String(storeId),
        );
        if (store) return store;
      }
    }

    // Si no se encuentra por ID, buscar por nombre de tienda si existe
    const storeNameFields = [
      "storeName",
      "tiendaNombre",
      "tienda_nombre",
      "store_name",
    ];
    for (const field of storeNameFields) {
      const storeName = product[field];
      if (storeName) {
        const store = storesList.find(
          (s) =>
            s.name?.toLowerCase() === storeName.toLowerCase() ||
            s.nombre_tienda?.toLowerCase() === storeName.toLowerCase() ||
            s.nombre?.toLowerCase() === storeName.toLowerCase(),
        );
        if (store) return store;
      }
    }

    return null;
  };

  // Encontrar la tienda del producto seleccionado (si selectedProduct es un ID)
  const selectedProductStore = findStoreForProduct(selectedProduct, stores);

  // Función para extraer número de teléfono de un valor que puede ser URL o número
  const extractPhoneNumber = (phoneValue) => {
    if (!phoneValue) return "";
    
    // Convertir a string de forma segura (maneja objetos como {url_imagen: '...'})
    let phoneStr = phoneValue;
    if (typeof phoneValue === 'object' && phoneValue.url_imagen) {
      phoneStr = String(phoneValue.url_imagen);
    } else if (typeof phoneValue !== 'string') {
      phoneStr = String(phoneValue || '');
    }
    
    // Si es una URL de wa.me, extraer el número
    if (phoneStr.includes("wa.me/")) {
      const match = phoneStr.match(/wa\.me\/([^?]+)/);
      if (match && match[1]) {
        // Eliminar caracteres no numéricos y asegurar que tenga el prefijo +
        const number = match[1].replace(/\D/g, "");
        return number.startsWith("+") ? number : `+${number}`;
      }
    }
    // Si ya es un número, devolverlo limpiando caracteres no numéricos y asegurando prefijo +
    const cleanedNumber = phoneValue.replace(/\D/g, "");
    return cleanedNumber.startsWith("+") ? cleanedNumber : `+${cleanedNumber}`;
  };

  // Adaptador: Convertir tienda al formato esperado por ProductDetailModal
  const adaptedStore = selectedProductStore
    ? {
        // Formato principal que espera ProductDetailModal (compatible con store.service.js)
        id: selectedProductStore.id,
        nombre:
          selectedProductStore.name ||
          selectedProductStore.nombre_tienda ||
          "Tienda",
        nombre_tienda:
          selectedProductStore.name ||
          selectedProductStore.nombre_tienda ||
          "Tienda",
        // Logo (si está disponible en los datos)
        logo:
          selectedProductStore.logo || selectedProductStore.logo_url || null,
        // Redes sociales en formato objeto que espera ProductDetailModal
        redesSociales: {
          whatsapp: (() => {
            const whatsappValue =
              selectedProductStore.whatsapp || selectedProductStore.phone;
            if (!whatsappValue) return "";
            return extractPhoneNumber(whatsappValue);
          })(),
          facebook: selectedProductStore.facebook || "",
          instagram: selectedProductStore.instagram || "",
          tiktok: selectedProductStore.tiktok || "",
        },
        // Campos adicionales para compatibilidad
        whatsapp: (() => {
          const whatsappValue =
            selectedProductStore.whatsapp || selectedProductStore.phone;
          if (!whatsappValue) return "300-000-0000";
          return extractPhoneNumber(whatsappValue);
        })(),
        phone: (() => {
          const phoneValue =
            selectedProductStore.phone || selectedProductStore.whatsapp;
          if (!phoneValue) return "300-000-0000";
          return extractPhoneNumber(phoneValue);
        })(),
        telefono: (() => {
          const phoneValue =
            selectedProductStore.phone || selectedProductStore.whatsapp;
          if (!phoneValue) return "300-000-0000";
          return extractPhoneNumber(phoneValue);
        })(),
        direccion: selectedProductStore.address || "Bucaramanga, Santander",
        instagram: selectedProductStore.instagram || "",
        facebook: selectedProductStore.facebook || "",
        // Información adicional si está disponible
        address: selectedProductStore.address || "Bucaramanga, Santander",
      }
    : null;

  // Productos a mostrar según paginación
  const productsPerPage = isMobile
    ? PRODUCTS_PER_PAGE_MOBILE
    : PRODUCTS_PER_PAGE_DESKTOP;
  const totalPages = Math.ceil(products.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const displayedProducts = products.slice(startIndex, endIndex);

  // Generar array de números de página con truncamiento
  const getPageNumbers = () => {
    const pages = [];

    // Si hay 7 páginas o menos, mostrar todas
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    // Mostrar 2 al inicio
    pages.push(1, 2);

    // Agregar puntos suspensivos
    pages.push("...");

    // Mostrar 2 al final
    pages.push(totalPages - 1, totalPages);

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="category-page">
      {/* Header global con búsqueda y autenticación - Oculto cuando el modal está abierto */}
      {!isModalOpen && <Header />}

      {/* Header con nombre de categoría e icono */}
      <CategoryHeader
        categoryName={categoryName}
        categoryIcon={categoryIcon}
        backgroundImage={categoryBackgroundImage}
        onBack={onBackClick}
      />

      {/* Catálogo de tiendas estilo fachada de centro comercial */}
      <StoresCatalog
        stores={stores}
        selectedStore={selectedStore}
        onStoreSelect={handleStoreSelect}
        categoryType={categoryName}
      />

      {/* Grid de productos de la categoría */}
      {products.length > 0 && (
        <>
          <ProductsGrid
            products={displayedProducts}
            formatPrice={formatPrice}
            onProductClick={handleProductClickWithId}
            title={`Productos de ${categoryName}`}
            backgroundImage={categoryProductsBackground}
          />

          {/* Paginación */}
          <div className="pagination-container">
            <button
              className="pagination-btn pagination-btn-prev"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Página anterior"
            >
              ←
            </button>

            <div className="pagination-numbers">
              {pageNumbers.map((pageNum, index) => {
                if (pageNum === "...") {
                  return (
                    <span
                      key={`ellipsis-${index}`}
                      className="pagination-ellipsis"
                    >
                      ...
                    </span>
                  );
                }
                return (
                  <button
                    key={pageNum}
                    className={`pagination-number ${currentPage === pageNum ? "active" : ""}`}
                    onClick={() => handlePageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              className="pagination-btn pagination-btn-next"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Página siguiente"
            >
              →
            </button>
          </div>
        </>
      )}

      {/* Slider de plazas para explorar otros pisos */}
      {/* Siempre visible, usa datos dinámicos desde Context */}
      <CategoryPlazaSlider
        plazas={mapCategoriesToPlazas(plazoletas, navigate)}
      />

      {/* Modal de producto avanzado - Ahora recibe solo el ID */}
      <ProductDetailModal
        product={selectedProduct}
        store={adaptedStore}
        isOpen={isModalOpen}
        onClose={closeProductModal}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default CategoryPage;
