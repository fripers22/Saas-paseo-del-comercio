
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
import { invalidateProductsCacheUseCase } from "../../application/use-cases/invalidate-products-cache.use-case";
import Header from "../../../../shared/components/Header";
import CategoryHeader from "../components/CategoryHeader";
import StoresCatalog from "../components/StoresCatalog";
import ProductsGrid from "../components/ProductsGrid";
import CategoryPlazaSlider from "../components/CategoryPlazaSlider";
// Importar Context de Plazoletas para datos dinámicos
import { usePlazoletas } from "../../../../shared/context/PlazoletasContext";
import { mapCategoriesToPlazas } from "../../viewmodel/category-data.contract";
import { ProductDetailModal, useProductModal } from "../../../products";
import Footer from "../../../../shared/components/Footer";
import {
  findStoreForProduct,
  adaptStoreForProductModal,
  getPageNumbers,
} from "./CategoryPage.utils";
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
  const router = useRouter();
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
      
      // Usar use-case para invalidar cache
      invalidateProductsCacheUseCase()
        .then(result => {
          if (DEBUG_LOGS) {
            if (result.success) {
              console.log('✅ [CategoryPage] Cache de productos invalidado:', result);
            } else {
              console.warn('⚠️ [CategoryPage] Error invalidando cache:', result.error);
            }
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

  // Encontrar la tienda del producto seleccionado (si selectedProduct es un ID)
  const selectedProductStore = findStoreForProduct(selectedProduct, stores);
  const adaptedStore = adaptStoreForProductModal(selectedProductStore);

  // Productos a mostrar según paginación
  const productsPerPage = isMobile
    ? PRODUCTS_PER_PAGE_MOBILE
    : PRODUCTS_PER_PAGE_DESKTOP;
  const totalPages = Math.ceil(products.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const displayedProducts = products.slice(startIndex, endIndex);

  const pageNumbers = getPageNumbers(totalPages);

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
