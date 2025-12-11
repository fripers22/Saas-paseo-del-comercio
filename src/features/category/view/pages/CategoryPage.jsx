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
    backgroundImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&h=600&fit=crop&q=80'
  },
  food: { 
    name: 'Comida', 
    icon: '🍔',
    backgroundImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&h=600&fit=crop&q=80'
  },
  fashion: { 
    name: 'Moda', 
    icon: '👔',
    backgroundImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=600&fit=crop&q=80'
  },
  home: { 
    name: 'Hogar', 
    icon: '🏠',
    backgroundImage: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=1600&h=600&fit=crop&q=80'
  },
  health: { 
    name: 'Salud', 
    icon: '💊',
    backgroundImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1600&h=600&fit=crop&q=80'
  },
  services: { 
    name: 'Servicios', 
    icon: '🔧',
    backgroundImage: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=1600&h=600&fit=crop&q=80'
  },
  automotive: { 
    name: 'Automóviles', 
    icon: '🚗',
    backgroundImage: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&h=600&fit=crop&q=80'
  },
  toys: { 
    name: 'Juguetes', 
    icon: '🧸',
    backgroundImage: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=1600&h=600&fit=crop&q=80'
  },
  professional: { 
    name: 'Profesionales', 
    icon: '💼',
    backgroundImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1600&h=600&fit=crop&q=80'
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
