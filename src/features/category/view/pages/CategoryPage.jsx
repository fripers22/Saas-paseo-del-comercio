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
import { plazasData } from '../../../home/view/data/plazaButtons';
import ProductModal from '../../../store/view/components/ProductModal';
import Footer from '../../../../shared/components/Footer';
// CSS importado en _app.jsx

// Mapeo de IDs de categoría a nombres, iconos e imágenes de fondo para HEADER
const CATEGORY_CONFIG = {
  technology: { 
    name: 'Tecnología', 
    icon: '💻',
    backgroundImage: '/assets/fondocards/ftecnologia.avif'
  },
  food: { 
    name: 'Comida', 
    icon: '🍔',
    backgroundImage: '/assets/fondocards/fcomidas.avif'
  },
  fashion: { 
    name: 'Moda', 
    icon: '👔',
    backgroundImage: '/assets/fondocards/fropa.avif'
  },
  home: { 
    name: 'Hogar', 
    icon: '🏠',
    backgroundImage: '/assets/fondocards/fhogar.avif'
  },
  health: { 
    name: 'Salud', 
    icon: '💊',
    backgroundImage: '/assets/fondocards/fsalud.avif'
  },
  services: { 
    name: 'Servicios', 
    icon: '🔧',
    backgroundImage: '/assets/fondocards/fservicios.avif'
  },
  automotive: { 
    name: 'Automóviles', 
    icon: '🚗',
    backgroundImage: '/assets/fondocards/fautos.avif'
  },
  toys: { 
    name: 'Juguetes', 
    icon: '🧸',
    backgroundImage: '/assets/fondocards/fjuguetes.avif'
  },
  professional: { 
    name: 'Profesionales', 
    icon: '💼',
    backgroundImage: '/assets/fondocards/fservicios.avif'
  },
  sports: { 
    name: 'Deportes', 
    icon: '⚽',
    backgroundImage: '/assets/fondocards/fdeportes.avif'
  },
  beauty: { 
    name: 'Belleza', 
    icon: '💄',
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
  // Placeholder para categorías faltantes
  'beauty': '/assets/categories/comidas.png',
  'sports': '/assets/categories/comidas.png',
  'home': '/assets/categories/comidas.png',
  'health': '/assets/categories/comidas.png',
  'services': '/assets/categories/comidas.png',
};

const PRODUCTS_PER_PAGE_DESKTOP = 12; // 4x3 grid
const PRODUCTS_PER_PAGE_MOBILE = 6;   // 2x3 grid

export function CategoryPage({ categoryName: propCategoryName, categoryIcon: propCategoryIcon, onBack }) {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Detectar si es móvil/tablet
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Usar props o obtener de la URL
  const categoryConfig = CATEGORY_CONFIG[categoryId] || { name: propCategoryName, icon: propCategoryIcon };
  const categoryName = categoryConfig.name || propCategoryName || 'Categoría';
  const categoryIcon = categoryConfig.icon || propCategoryIcon || '🛒';
  const categoryBackgroundImage = categoryConfig.backgroundImage || '';
  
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

  // Abrir modal de producto
  const handleOpenProductModal = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  // Cerrar modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedProduct(null), 300);
  };

  // Encontrar la tienda del producto seleccionado
  const selectedProductStore = selectedProduct 
    ? stores.find(store => store.id === selectedProduct.storeId)
    : null;

  // Determinar el tipo de categoría para la navegación
  const categoryType = categoryId || (isFood ? 'food' : 'technology');

  // Productos a mostrar según paginación
  const productsPerPage = isMobile ? PRODUCTS_PER_PAGE_MOBILE : PRODUCTS_PER_PAGE_DESKTOP;
  const totalPages = Math.ceil(products.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const displayedProducts = products.slice(startIndex, endIndex);
  
  // Generar array de números de página
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="category-page">
      {/* Header global con búsqueda y autenticación */}
      <Header />
      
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
            onProductClick={handleOpenProductModal}
            title={`Productos de ${categoryName}`}
            backgroundImage={CATEGORY_PRODUCTS_BACKGROUNDS[categoryType] || CATEGORY_PRODUCTS_BACKGROUNDS['food']}
          />
          
          {/* Paginación */}
          <div className="pagination-container">
            <button 
              className="pagination-btn pagination-btn-prev"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              ‹ Anterior
            </button>
            
            <div className="pagination-numbers">
              {pageNumbers.map((pageNum) => (
                <button
                  key={pageNum}
                  className={`pagination-number ${currentPage === pageNum ? 'active' : ''}`}
                  onClick={() => handlePageChange(pageNum)}
                >
                  {pageNum}
                </button>
              ))}
            </div>
            
            <button 
              className="pagination-btn pagination-btn-next"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Siguiente ›
            </button>
          </div>

          {/* Slider de plazas para explorar otros pisos */}
          <CategoryPlazaSlider 
            plazas={plazasData.map((plaza) => ({
              ...plaza,
              onClick: () => navigate(plaza.path),
            }))}
          />
        </>
      )}

      {/* Modal de producto */}
      <ProductModal
        product={selectedProduct}
        store={selectedProductStore}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default CategoryPage;
