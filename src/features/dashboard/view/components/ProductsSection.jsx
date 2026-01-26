import React, { useState, useEffect } from 'react';
import CreateProductModal from '../../../../store/view/components/CreateProductModal';
import { ProductCard } from '../../../category/view/components/ProductCard/ProductCard';
import { ProductDetailModal, useProductModal } from '../../../products';
import { getProductDetails } from '../../../../shared/data/ModalProductos';
import { getProductsByStore } from '../../../../shared/data/CardsProductos';
import { useToast } from '../../../../shared/components/Toast';
import { useUser } from '@clerk/nextjs';
import ProfessionalModal from '../../../../shared/components/Modal/ProfessionalModal';
import * as TablerIcons from '@tabler/icons-react';

export default function ProductsSection({ onProductClick }) {
  const { user } = useUser();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const toast = useToast();
  
  // Hook del modal de productos avanzado
  const { isModalOpen, selectedProduct: productToView, openProductModal, closeProductModal } = useProductModal();

  // Cargar productos desde BD
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        if (!user?.id) {
          setProducts([]);
          return;
        }
        
        // Consultar tienda del usuario desde la BD usando clerk_user_id
        const storeResponse = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
        const storeData = await storeResponse.json();

        if (!storeData.success || !storeData.data || storeData.data.length === 0) {
          setProducts([]);
          return;
        }

        const storeId = storeData.data[0].id;
        
        // En dashboard, mostrar TODOS los productos (no filtrar por estado)
        const productsData = await getProductsByStore(storeId, { 
          limit: 100,
          status: null // No filtrar por estado en dashboard
        });
        setProducts(productsData || []);
      } catch (error) {
        console.error('❌ Error al cargar productos:', error);
        toast.error('Error al cargar productos');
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
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const PRODUCTS_PER_PAGE_DESKTOP = 12;
  const PRODUCTS_PER_PAGE_MOBILE = 6;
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

  const getPageNumbers = () => Array.from({ length: totalPages }, (_, i) => i + 1);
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
      
      if (result.success && result.product) {
        setSelectedProduct(result.product);
      } else {
        setSelectedProduct(product);
      }
      setShowEditModal(true);
    } catch (error) {
      console.error('❌ [ProductsSection] Error al cargar producto completo:', error);
      setSelectedProduct(product);
      setShowEditModal(true);
    }
  };

  const reloadProducts = async () => {
    try {
      if (!user?.id) {
        return;
      }

      // Limpiar cache ANTES de recargar
      if (typeof window !== 'undefined') {
        const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('products_cache_'));
        cacheKeys.forEach(key => localStorage.removeItem(key));
      }
      
      // Consultar tienda del usuario desde la BD usando clerk_user_id (igual que en useEffect)
      const storeResponse = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
      const storeData = await storeResponse.json();
      
      if (!storeData.success || !storeData.data || storeData.data.length === 0) {
        setProducts([]);
        return;
      }

      const storeId = storeData.data[0].id;
      
      const productsData = await getProductsByStore(storeId, { 
        limit: 100,
        status: null, // No filtrar por estado en dashboard
        _t: Date.now() // Timestamp para evitar cache
      });
      setProducts(productsData || []);
    } catch (error) {
      console.error('❌ Error recargando productos:', error);
      toast.error('Error al recargar productos');
    }
  };

  const handleProductCreated = () => {
    // Limpiar cache de productos
    if (typeof window !== 'undefined') {
      const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('products_cache_'));
      cacheKeys.forEach(key => localStorage.removeItem(key));
    }
    
    toast.success('✅ Producto creado exitosamente');
    setShowCreateModal(false);
    
    // Recargar productos inmediatamente
    setTimeout(() => {
      reloadProducts();
    }, 100);
  };

  const handleProductUpdated = () => {
    // Limpiar cache de productos
    if (typeof window !== 'undefined') {
      const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('products_cache_'));
      cacheKeys.forEach(key => localStorage.removeItem(key));
    }
    
    toast.success('✅ Producto actualizado exitosamente');
    setShowEditModal(false);
    setSelectedProduct(null);
    
    // Recargar productos inmediatamente
    setTimeout(() => {
      reloadProducts();
    }, 100);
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

      toast.success(`🗑️ Producto "${productToDelete.name}" eliminado exitosamente`);
      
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
          // Los productos YA vienen con campos camelCase desde el API
          // No necesitamos mapear, solo asegurarnos de tener todos los campos necesarios
          const productCard = {
            ...product, // Ya tiene: id, name, price, rating, reviewCount, image, storeId
            clicks: product.clicks || 0 // Agregar clicks si no existe
          };
          
          return (
          <div key={product.id} className="product-card-wrapper" style={{ position: 'relative' }}>
            <ProductCard
              product={productCard}
              formatPrice={formatPrice}
              onClick={() => onProductClick && onProductClick(productCard)}
            />
            
            {/* Badge de vistas */}
            <div style={{
              position: 'absolute',
              top: 8,
              right: 8,
              background: 'rgba(255,255,255,0.85)',
              borderRadius: 8,
              padding: '4px 8px',
              fontSize: 12,
              color: '#374151',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              zIndex: 2
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" title="Vistas">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              <span>{product.clicks || 0}</span>
            </div>

            {/* Overlay con botones de acción (hover effect) */}
            <div className="product-hover-overlay">
              <div className="product-hover-actions">

                <button
  className="product-hover-btn view-btn"
  onClick={async (e) => {
    e.stopPropagation();
    const fullProduct = await getProductDetails(productCard.id);
    openProductModal(fullProduct);
  }}
  title="Ver detalles"
>



                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                  Ver
                </button>
                <button className="product-hover-btn edit-btn" onClick={e => handleEditProduct(e, productCard)} title="Editar producto">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  Editar
                </button>
                <button className="product-hover-btn delete-btn" onClick={e => handleDeleteProduct(e, productCard)} title="Eliminar producto">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  Eliminar
                </button>
              </div>
            </div>
          </div>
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
          onClick: confirmDeleteProduct,
          icon: TablerIcons.IconTrash
        }}
        secondaryButton={{
          label: 'Cancelar',
          onClick: cancelDelete
        }}
      />
      
      {totalPages > 1 && (
        <div className="pagination-container">
          <button className="pagination-btn pagination-btn-prev" disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>Anterior</button>
          {getPageNumbers().map((page) => (
            <button key={page} className={`pagination-btn${page === currentPage ? ' active' : ''}`} onClick={() => handlePageChange(page)}>{page}</button>
          ))}
          <button className="pagination-btn pagination-btn-next" disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}>Siguiente</button>
        </div>
      )}
    </div>
  );
}
