import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import CreateProductModal from '../../../../store/view/components/CreateProductModal';
import { ProductCard } from '../../../category/view/components/ProductCard/ProductCard';
import { ProductDetailModal, useProductModal } from '../../../products';
import { getProductDetails } from '../../../../shared/data/ModalProductos';
import { getProductsByStore } from '../../../../shared/data/CardsProductos';
import { useToast } from '../../../../shared/components/Toast';
import { useUser } from '@clerk/nextjs';
import ProfessionalModal from '../../../../shared/components/Modal/ProfessionalModal';
import { IconSun, IconMoon, IconBell } from '@tabler/icons-react';
import { useTheme } from '../../../../shared/context/ThemeContext';
import { NotificationBell } from '../../../../shared/components/Notifications';
import { touchImageUrlsFromData } from '../../../../shared/utils/imageProxy';

export default function ProductsSection({ onProductClick }) {
  const router = useRouter();
  const { user } = useUser();
  const { isDark, toggleTheme } = useTheme();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [isTabletOrMobile, setIsTabletOrMobile] = useState(false); // Para modal fullscreen
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(null); // ID del producto con menú abierto
  const toast = useToast();
  
  // Hook del modal de productos avanzado
  const { isModalOpen, selectedProduct: productToView, openProductModal, closeProductModal } = useProductModal();

  // Detectar parámetro URL para abrir modal de crear producto
  useEffect(() => {
    if (router.query.openCreateProduct === 'true') {
      setShowCreateModal(true);
      // Limpiar el parámetro de la URL sin recargar la página
      const { openCreateProduct, ...restQuery } = router.query;
      router.replace({
        pathname: router.pathname,
        query: restQuery
      }, undefined, { shallow: true });
    }
  }, [router.query.openCreateProduct]);

  // Cargar productos desde BD
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        if (!user?.id) {
          console.log('⚠️ [ProductsSection] No user ID disponible');
          setProducts([]);
          return;
        }
        
        // Consultar tienda del usuario desde la BD usando clerk_user_id
        console.log(`🔍 [ProductsSection] Fetching tienda para clerkUserId: ${user.id}`);
        const storeResponse = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
        
        if (!storeResponse.ok) {
          const errorData = await storeResponse.json().catch(() => ({}));
          console.error(`❌ [ProductsSection] Error al obtener tienda: ${storeResponse.status}`, errorData);
          toast.error(`Error al obtener tienda: ${storeResponse.status}`);
          setProducts([]);
          return;
        }
        
        const storeData = await storeResponse.json();

        if (!storeData.success || !storeData.data || storeData.data.length === 0) {
          console.log('ℹ️ [ProductsSection] No tiendas encontradas para usuario');
          setProducts([]);
          return;
        }

        const storeId = storeData.data[0].id;
        console.log(`✅ [ProductsSection] Tienda encontrada: ${storeId}`);
        
        // En dashboard, mostrar TODOS los productos (no filtrar por estado)
        const productsData = await getProductsByStore(storeId, { 
          limit: 100,
          status: null // No filtrar por estado en dashboard
        });
        setProducts(productsData || []);
      } catch (error) {
        console.error('❌ [ProductsSection] Error al cargar productos:', error);
        toast.error(`Error al cargar productos: ${error.message}`);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProducts();
    }
  }, [user]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      // Incluir tablets (hasta 1024px) para modal fullscreen de notificaciones
      setIsTabletOrMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Detectar si es dispositivo táctil
  const isTouchDevice = typeof window !== 'undefined' && 
    ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  const PRODUCTS_PER_PAGE_DESKTOP = 12;
  const PRODUCTS_PER_PAGE_MOBILE = 8; // 2x4 grid (8 productos)
  const productsPerPage = isMobile ? PRODUCTS_PER_PAGE_MOBILE : PRODUCTS_PER_PAGE_DESKTOP;
  const totalPages = Math.ceil(products.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = products.slice(startIndex, endIndex);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const productsSection = document.querySelector('.dashboard-products-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /**
   * Genera números de página escalables con puntos suspensivos
   * Muestra: [1] ... [4] [5] [6] ... [10] cuando hay muchas páginas
   */
  const getPageNumbers = () => {
    const delta = 2; // Número de páginas a mostrar alrededor de la actual
    const pages = [];
    
    if (totalPages <= 7) {
      // Si hay 7 o menos páginas, mostrar todas
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    
    // Siempre mostrar primera página
    pages.push(1);
    
    // Calcular rango de páginas a mostrar
    let rangeStart = Math.max(2, currentPage - delta);
    let rangeEnd = Math.min(totalPages - 1, currentPage + delta);
    
    // Ajustar rango si estamos cerca del inicio
    if (currentPage <= delta + 2) {
      rangeEnd = Math.min(totalPages - 1, 5);
    }
    
    // Ajustar rango si estamos cerca del final
    if (currentPage >= totalPages - delta - 1) {
      rangeStart = Math.max(2, totalPages - 4);
    }
    
    // Agregar "..." si hay gap después de la primera página
    if (rangeStart > 2) {
      pages.push('...');
    }
    
    // Agregar páginas del rango
    for (let i = rangeStart; i <= rangeEnd; i++) {
      pages.push(i);
    }
    
    // Agregar "..." si hay gap antes de la última página
    if (rangeEnd < totalPages - 1) {
      pages.push('...');
    }
    
    // Siempre mostrar última página
    if (totalPages > 1) {
      pages.push(totalPages);
    }
    
    return pages;
  };
  
  const formatPrice = (price) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);
  
  const handleCreateProduct = () => {
    setSelectedProduct(null);
    setShowCreateModal(true);
  };

  const handleEditProduct = async (e, product) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/products/${product.id}`);
      const result = await response.json();
      
      if (response.ok && result.success && result.product) {
        setSelectedProduct(result.product);
      } else {
        console.warn('⚠️ [ProductsSection] Fallback a datos de card para edición:', {
          productId: product.id,
          status: response.status,
          success: result?.success,
          error: result?.error,
          details: result?.details
        });
        toast.warning('No se pudo obtener el detalle completo; usando datos de respaldo para editar', 5000);
        setSelectedProduct(product);
      }
      setShowEditModal(true);
    } catch (error) {
      console.error('❌ [ProductsSection] Error al cargar producto completo:', error);
      toast.warning('Error de red al cargar detalle completo; usando datos de respaldo', 5000);
      setSelectedProduct(product);
      setShowEditModal(true);
    }
  };

  const reloadProducts = async () => {
    try {
      console.log('🔄 [ProductsSection] Iniciando recarga de productos...');
      
      if (!user?.id) {
        console.warn('⚠️ [ProductsSection] No hay usuario, cancelando recarga');
        return;
      }

      // Limpiar cache ANTES de recargar
      if (typeof window !== 'undefined') {
        const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('products_cache_'));
        console.log(`🧹 [ProductsSection] Limpiando ${cacheKeys.length} entradas de cache de localStorage`);
        cacheKeys.forEach(key => localStorage.removeItem(key));
      }
      
      // Consultar tienda del usuario desde la BD usando clerk_user_id (igual que en useEffect)
      const storeResponse = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
      const storeData = await storeResponse.json();
      
      if (!storeData.success || !storeData.data || storeData.data.length === 0) {
        console.warn('⚠️ [ProductsSection] No se encontró tienda para el usuario');
        setProducts([]);
        return;
      }

      const storeId = storeData.data[0].id;
      console.log(`🏪 [ProductsSection] Recargando productos de tienda #${storeId}...`);
      
      // ✅ SOLUCIÓN: Invalidar cache del servidor ANTES de consultar
      console.log('🚨 [ProductsSection] Invalidando cache del servidor...');
      try {
        const invalidateResponse = await fetch(`/api/cardsproductos?invalidateStore=${storeId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        const invalidateResult = await invalidateResponse.json();
        console.log('✅ [ProductsSection] Cache del servidor invalidado:', invalidateResult);
      } catch (cacheError) {
        console.warn('⚠️ [ProductsSection] Error al invalidar cache (continuando):', cacheError);
      }
      
      // Esperar un momento para que la invalidación se propague (aumentado a 200ms)
      console.log('⏳ [ProductsSection] Esperando 200ms para que la invalidación se propague...');
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const productsData = await getProductsByStore(storeId, { 
        limit: 100,
        status: null, // No filtrar por estado en dashboard
      });
      
      console.log(`✅ [ProductsSection] ${productsData?.length || 0} productos obtenidos, actualizando estado...`);
      setProducts(productsData || []);
      console.log('✅ [ProductsSection] Estado actualizado correctamente');
    } catch (error) {
      console.error('❌ [ProductsSection] Error recargando productos:', error);
      toast.error('Error al recargar productos');
    }
  };

  const handleProductCreated = () => {
    // Limpiar cache de productos
    if (typeof window !== 'undefined') {
      const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('products_cache_'));
      cacheKeys.forEach(key => localStorage.removeItem(key));
    }
    
    toast.success('Producto creado exitosamente');
    setShowCreateModal(false);
    
    // Recargar productos inmediatamente
    setTimeout(() => {
      reloadProducts();
    }, 100);
  };

  const handleProductUpdated = () => {
    console.log('📝 [ProductsSection] Producto actualizado, iniciando proceso de recarga...');
    
    // Limpiar cache de productos
    if (typeof window !== 'undefined') {
      const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('products_cache_'));
      console.log(`🧹 [ProductsSection] Limpiando ${cacheKeys.length} entradas de cache`);
      cacheKeys.forEach(key => localStorage.removeItem(key));
    }
    
    toast.success('Producto actualizado exitosamente');
    setShowEditModal(false);
    setSelectedProduct(null);
    
    // ✅ SOLUCIÓN: Esperar más tiempo para que la actualización se propague en Supabase
    console.log('⏱️ [ProductsSection] Programando recarga en 500ms para asegurar propagación...');
    setTimeout(() => {
      reloadProducts();
    }, 500); // Aumentado de 100ms a 500ms
  };
  
  const handleDeleteProduct = (e, product) => {
    e.stopPropagation();
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      const response = await fetch(`/api/products/${productToDelete.id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        toast.error(result.error || 'Error al eliminar el producto');
        return;
      }

      touchImageUrlsFromData(productToDelete, result);

      toast.success(`Producto "${productToDelete.name}" eliminado exitosamente`);
      
      // Limpiar cache
      if (typeof window !== 'undefined') {
        const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('products_cache_'));
        cacheKeys.forEach(key => localStorage.removeItem(key));
      }

      // Recargar productos
      await reloadProducts();

      // Cerrar modal
      setShowDeleteModal(false);
      setProductToDelete(null);

    } catch (error) {
      console.error('Error al eliminar producto:', error);
      toast.error('Error al eliminar el producto');
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setProductToDelete(null);
  };

  return (
    <div className="dashboard-products-section">
      <div className="dashboard-products-header">
        <h2 className="dashboard-products-title">Gestión de Productos</h2>
        
        <button onClick={handleCreateProduct} className="dashboard-create-btn">
          <span style={{ fontSize: '16px', fontWeight: 'bold' }}>+</span>
          Crear Producto
        </button>
        
        {/* Botones de utilidad - solo visible en móvil */}
        <div className="dashboard-utility-buttons">
          <button 
            onClick={toggleTheme}
            className="utility-btn theme-btn"
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {isDark ? <IconSun size={20} /> : <IconMoon size={20} />}
          </button>
          <NotificationBell useFullscreenModal={isTabletOrMobile} />
        </div>
      </div>
      
      {loading ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem', 
          color: '#6b7280',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <img 
            src="/assets/loading/cargando.gif" 
            alt="Cargando..." 
            style={{
              width: '80px',
              height: '80px',
              marginBottom: '1.5rem',
              mixBlendMode: 'multiply',
              filter: 'contrast(1.2)'
            }}
          />
          <p>Cargando productos...</p>
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
          <p>No tienes productos aún. ¡Crea tu primer producto!</p>
        </div>
      ) : (
        <div className="dashboard-products-grid">
        {currentProducts.map(product => {
          const productCard = {
            ...product,
            clicks: product.clicks || 0
          };
          
          return (
            <div 
              key={product.id} 
              style={{ position: 'relative' }}
              onMouseEnter={(e) => {
                if (!isMobile) {
                  const actions = e.currentTarget.querySelector('.product-dashboard-actions');
                  if (actions) actions.style.opacity = '1';
                }
              }}
              onMouseLeave={(e) => {
                if (!isMobile) {
                  const actions = e.currentTarget.querySelector('.product-dashboard-actions');
                  if (actions) actions.style.opacity = '0';
                }
              }}
            >
              <div className="product-card-wrapper">
              {/* ProductCard estándar idéntico a plazoletas/tiendas */}
              <ProductCard
                product={productCard}
                formatPrice={formatPrice}
                onClick={() => {
                  // En móvil touch, abrir menú contextual
                  if (isMobile && isTouchDevice) {
                    setMobileMenuOpen(mobileMenuOpen === product.id ? null : product.id);
                  } else {
                    // En desktop, abrir modal directamente
                    getProductDetails(productCard.id).then(fullProduct => {
                      openProductModal(fullProduct);
                    });
                  }
                }}
              />
              
              {/* Menú contextual móvil */}
              {isMobile && isTouchDevice && mobileMenuOpen === product.id && (
                <div className="mobile-context-menu">
                  <button
                    className="mobile-menu-option mobile-menu-view"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileMenuOpen(null);
                      getProductDetails(productCard.id).then(fullProduct => {
                        openProductModal(fullProduct);
                      });
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    Ver
                  </button>
                  <button
                    className="mobile-menu-option mobile-menu-edit"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileMenuOpen(null);
                      handleEditProduct(e, product);
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Editar
                  </button>
                  <button
                    className="mobile-menu-option mobile-menu-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileMenuOpen(null);
                      handleDeleteProduct(e, product);
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Eliminar
                  </button>
                </div>
              )}
              </div>
              
              {/* Botones de gestión en desktop (hover) */}
              {!isMobile && (
                <div 
                  className="product-dashboard-actions"
                  style={{
                    position: 'absolute',
                    bottom: 12,
                    left: 12,
                    right: 12,
                    display: 'flex',
                    gap: 8,
                    opacity: 0,
                    transition: 'opacity 0.2s ease',
                    pointerEvents: 'none'
                  }}
                >
                  <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditProduct(e, product);
                  }}
                  style={{
                    flex: 1,
                    background: 'rgba(59, 130, 246, 0.95)',
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    padding: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    fontSize: '14px',
                    fontWeight: 600,
                    pointerEvents: 'auto',
                    backdropFilter: 'blur(8px)'
                  }}
                  title="Editar"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Editar
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteProduct(e, product);
                  }}
                  style={{
                    flex: 1,
                    background: 'rgba(239, 68, 68, 0.95)',
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    padding: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    fontSize: '14px',
                    fontWeight: 600,
                    pointerEvents: 'auto',
                    backdropFilter: 'blur(8px)'
                  }}
                  title="Eliminar"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                  </svg>
                  Eliminar
                </button>
              </div>              )}            </div>
          );
        })}
        </div>
      )}
      
      {/* Modal de Crear Producto */}
      <CreateProductModal 
        isOpen={showCreateModal} 
        onClose={() => setShowCreateModal(false)} 
        onProductCreated={handleProductCreated}
        editMode={false}
        initialProduct={null}
      />

      {/* Modal de Editar Producto */}
      <CreateProductModal 
        isOpen={showEditModal} 
        onClose={() => {
          setShowEditModal(false);
          setSelectedProduct(null);
        }} 
        onProductCreated={handleProductUpdated}
        editMode={true}
        initialProduct={selectedProduct}
      />
      
      {/* Modal de Ver Detalles del Producto */}
      <ProductDetailModal 
        isOpen={isModalOpen}
        product={productToView}
        onClose={closeProductModal}
      />

      {/* Modal de Confirmación de Eliminación */}
      <ProfessionalModal
        isOpen={showDeleteModal}
        onClose={cancelDelete}
        title="¿Eliminar producto?"
        description={`Estás a punto de eliminar permanentemente "${productToDelete?.name}".`}
        type="confirm"
        items={[
          'Se eliminarán todas las imágenes',
          'Se eliminarán las etiquetas y características',
          'Esta acción no se puede deshacer'
        ]}
        primaryButton={{
          label: 'Sí, eliminar',
          onClick: confirmDeleteProduct
        }}
        secondaryButton={{
          label: 'Cancelar',
          onClick: cancelDelete
        }}
      />
      
      {totalPages > 1 && (
        <div className="pagination-container">
          <button 
            className="pagination-btn pagination-btn-prev" 
            disabled={currentPage === 1} 
            onClick={() => handlePageChange(currentPage - 1)}
          >
            Anterior
          </button>
          
          {getPageNumbers().map((page, index) => {
            if (page === '...') {
              return (
                <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                  ...
                </span>
              );
            }
            
            return (
              <button 
                key={page} 
                className={`pagination-btn${page === currentPage ? ' active' : ''}`} 
                onClick={() => handlePageChange(page)}
              >
                {page}
              </button>
            );
          })}
          
          <button 
            className="pagination-btn pagination-btn-next" 
            disabled={currentPage === totalPages} 
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
