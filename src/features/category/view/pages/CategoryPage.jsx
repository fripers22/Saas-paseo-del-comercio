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

import { useState } from 'react';
import { useParams, useNavigate } from '../../../../lib/navigation';
import { useCategoryViewModel } from '../../viewmodel/useCategoryViewModel';
import Header from '../../../../shared/components/Header';
import CategoryHeader from '../components/CategoryHeader';
import StoresCatalog from '../components/StoresCatalog';
import ProductsGrid from '../components/ProductsGrid';
import CategoryNavigation from '../components/CategoryNavigation';
import ProductModal from '../../../store/view/components/ProductModal';
import Footer from '../../../../shared/components/Footer';
// CSS importado en _app.jsx

// Mapeo de IDs de categoría a nombres, iconos e imágenes de fondo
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

const PRODUCTS_PER_PAGE = 12;

export function CategoryPage({ categoryName: propCategoryName, categoryIcon: propCategoryIcon, onBack }) {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [visibleProducts, setVisibleProducts] = useState(PRODUCTS_PER_PAGE);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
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

  // Cargar más productos
  const handleLoadMore = () => {
    setVisibleProducts(prev => prev + PRODUCTS_PER_PAGE);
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

  // Productos a mostrar
  const displayedProducts = products.slice(0, visibleProducts);
  const hasMoreProducts = visibleProducts < products.length;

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
          />
          
          {/* Botón cargar más */}
          {hasMoreProducts && (
            <div className="load-more-container">
              <button 
                className="load-more-btn"
                onClick={handleLoadMore}
              >
                <span className="load-more-icon">⬇</span>
                Ver más productos
                <span className="load-more-count">
                  ({products.length - visibleProducts} restantes)
                </span>
              </button>
            </div>
          )}
        </>
      )}

      {/* Navegación entre categorías */}
      <CategoryNavigation currentCategory={categoryType} />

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
