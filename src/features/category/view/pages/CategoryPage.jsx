'use client';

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

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from '../../../../lib/navigation';
import { useCategoryViewModel } from '../../viewmodel/useCategoryViewModel';
import Header from '../../../../shared/components/Header';
import CategoryHeader from '../components/CategoryHeader';
import StoresCatalog from '../components/StoresCatalog';
import ProductsGrid from '../components/ProductsGrid';
import CategoryPlazaSlider from '../components/CategoryPlazaSlider';
// Importar Context de Plazoletas para datos dinámicos
import { usePlazoletas } from '../../../../shared/context/PlazoletasContext';
import { mapCategoriesToPlazas } from '../../../../shared/data/Plazoletas/categoryIcons';
import { ProductDetailModal, useProductModal } from '../../../products';
import Footer from '../../../../shared/components/Footer';
// CSS importado en _app.jsx

// Mapeo de IDs de categoría a nombres, iconos e imágenes de fondo para HEADER
const CATEGORY_CONFIG = {
  technology: { 
    name: 'Tecnología', 
    icon: '/assets/IconsButtonsHome/computadora.avif',
    backgroundImage: '/assets/fondocards/ftecnologia.avif'
  },
  food: { 
    name: 'Comida', 
    icon: '/assets/IconsButtonsHome/pizza.svg',
    backgroundImage: '/assets/fondocards/fcomidas.avif'
  },
  fashion: { 
    name: 'Moda', 
    icon: '/assets/IconsButtonsHome/ropa.avif',
    backgroundImage: '/assets/fondocards/fropa.avif'
  },
  home: { 
    name: 'Hogar', 
    icon: '/assets/IconsButtonsHome/muebles.avif',
    backgroundImage: '/assets/fondocards/fhogar.avif'
  },
  health: { 
    name: 'Salud', 
    icon: '/assets/IconsButtonsHome/medicina.avif',
    backgroundImage: '/assets/fondocards/fsalud.avif'
  },
  services: { 
    name: 'Servicios', 
    icon: '/assets/IconsButtonsHome/llave.avif',
    backgroundImage: '/assets/fondocards/fservicios.avif'
  },
  automotive: { 
    name: 'Automóviles', 
    icon: '/assets/IconsButtonsHome/concesionario.avif',
    backgroundImage: '/assets/fondocards/fautos.avif'
  },
  toys: { 
    name: 'Juguetes', 
    icon: '/assets/IconsButtonsHome/juguetes.avif',
    backgroundImage: '/assets/fondocards/fjuguetes.avif'
  },
  professional: { 
    name: 'Profesionales', 
    icon: '💼',
    backgroundImage: '/assets/fondocards/fservicios.avif'
  },
  sports: { 
    name: 'Deportes', 
    icon: '/assets/IconsButtonsHome/deportes.avif',
    backgroundImage: '/assets/fondocards/fdeportes.avif'
  },
  beauty: { 
    name: 'Belleza', 
    icon: '/assets/IconsButtonsHome/esmalte.avif',
    backgroundImage: '/assets/fondocards/fbelleza.avif'
  },
};

// Mapeo de categorías a imágenes de fondo para SECCIÓN DE PRODUCTOS
const CATEGORY_PRODUCTS_BACKGROUNDS = {
  'technology': '/assets/categories/tecnologia.png',
  'automotive': '/assets/categories/automotriz.png',
  'fashion': '/assets/categories/moda.png',
  'food': '/assets/categories/comidas.png',
  'toys': '/assets/categories/juguetes.png',
  'beauty': '/assets/categories/belleza.jpeg',
  'sports': '/assets/categories/deportes.jpeg',
  'home': '/assets/categories/hogar.jpeg',
  'health': '/assets/categories/salud.jpeg',
  'services': '/assets/categories/servicios.jpeg',
};

const PRODUCTS_PER_PAGE_DESKTOP = 12; // 4x3 grid
const PRODUCTS_PER_PAGE_MOBILE = 6;   // 2x3 grid

export function CategoryPage({ categoryName: propCategoryName, categoryIcon: propCategoryIcon, onBack }) {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  
  // Hook del modal de productos avanzado
  const { isModalOpen, selectedProduct, openProductModal, closeProductModal } = useProductModal();
  
  // Obtener plazoletas dinámicamente desde Context
  const { plazoletas, loading: plazoletasLoading } = usePlazoletas();
  
  // Detectar si es móvil/tablet
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Scroll al inicio cuando cambia la categoría
  useEffect(() => {
    // Usar setTimeout para asegurar que se ejecute después del render
    const timer = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 0);
    
    return () => clearTimeout(timer);
  }, [categoryId]);
  
  // Buscar configuración dinámica de la plazoleta o usar fallback estático
  const currentPlazoleta = plazoletas.find(p => p.slug === categoryId);
  const categoryConfig = currentPlazoleta || CATEGORY_CONFIG[categoryId] || { name: propCategoryName, icon: propCategoryIcon };
  const categoryName = categoryConfig.name || propCategoryName || 'Categoría';
  const categoryIcon = currentPlazoleta?.iconoPlaza || categoryConfig.icon || propCategoryIcon || '🛒';
  const categoryBackgroundImage = currentPlazoleta?.imagenFondo || categoryConfig.backgroundImage || '';
  
  const {
    stores,
    products,
    featuredProducts,
    selectedStore,
    isFood,
    handleStoreSelect,
    handleProductClick,
    formatPrice,
  } = useCategoryViewModel(categoryId || categoryName, categoryIcon);

  // Volver al home
  const onBackClick = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/', { state: { skipIntro: true } });
    }
  };

  // Cambiar de página
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    // Scroll suave hacia el grid de productos
    const productsSection = document.querySelector('.products-grid-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Adaptador: Convertir producto de categoría al formato del ProductDetailModal
  const adaptProductForModal = (product) => {
    if (!product) return null;
    
    return {
      id: product.id,
      nombre_producto: product.name,
      descripcion: product.description || 'Sin descripción disponible',
      precio_base: product.price,
      precio_original: product.price,
      descuento: 0,
      cantidad: product.stock || 1,
      categoria: categoryName,
      images: product.images || (product.image ? [product.image] : []),
      calificacion_promedio: product.rating || 0,
      total_valoraciones: product.reviewCount || 0,
      storeId: product.storeId,
      estado: product.estado || 'PUBLICADO',
      detalles_adicionales: product.detalles_adicionales || '',
      simpleTags: product.simpleTags || [
        { id: 1, content: '🚚 Envío disponible' },
        { id: 2, content: '✅ Producto verificado' }
      ],
      customDetails: product.customDetails || []
    };
  };

  // Producto adaptado para el modal
  const adaptedProduct = adaptProductForModal(selectedProduct);

  // Encontrar la tienda del producto seleccionado y adaptarla
  const selectedProductStore = selectedProduct 
    ? stores.find(store => store.id === selectedProduct.storeId)
    : null;
  
  // Adaptador: Convertir tienda al formato esperado por el modal
  const adaptedStore = selectedProductStore ? {
    id_tienda: selectedProductStore.id,
    nombre_tienda: selectedProductStore.name,
    telefono: selectedProductStore.whatsapp || selectedProductStore.phone || '300-000-0000',
    direccion: selectedProductStore.address || 'Bucaramanga, Santander',
    whatsapp: selectedProductStore.whatsapp || selectedProductStore.phone,
    instagram: selectedProductStore.instagram,
    facebook: selectedProductStore.facebook
  } : null;

  // Determinar el tipo de categoría para la navegación
  const categoryType = categoryId || (isFood ? 'food' : 'technology');

  // Productos a mostrar según paginación
  const productsPerPage = isMobile ? PRODUCTS_PER_PAGE_MOBILE : PRODUCTS_PER_PAGE_DESKTOP;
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
    pages.push('...');
    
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
        categoryType={categoryType}
      />

      {/* Grid de productos de la categoría */}
      {products.length > 0 && (
        <>
          <ProductsGrid 
            products={displayedProducts}
            formatPrice={formatPrice}
            onProductClick={openProductModal}
            title={`Productos de ${categoryName}`}
            backgroundImage={CATEGORY_PRODUCTS_BACKGROUNDS[categoryType] || CATEGORY_PRODUCTS_BACKGROUNDS['food']}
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
                if (pageNum === '...') {
                  return (
                    <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                      ...
                    </span>
                  );
                }
                return (
                  <button
                    key={pageNum}
                    className={`pagination-number ${currentPage === pageNum ? 'active' : ''}`}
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

          {/* Slider de plazas para explorar otros pisos */}
          {/* Usa datos dinámicos desde Context */}
          <CategoryPlazaSlider 
            plazas={mapCategoriesToPlazas(plazoletas, navigate)}
          />
        </>
      )}

      {/* Modal de producto avanzado */}
      <ProductDetailModal
        product={adaptedProduct}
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
