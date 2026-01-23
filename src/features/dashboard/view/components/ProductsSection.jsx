import React, { useState, useEffect } from 'react';
import CreateProductModal from '../../../../store/view/components/CreateProductModal';
import { ProductCard } from '../../../category/view/components/ProductCard/ProductCard';
import { dashboardProducts } from '../../../../store/data/dashboardData';
import { useToast } from '../../../../shared/components/Toast';

export default function ProductsSection({ onProductClick }) {
  const mockProducts = dashboardProducts;
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const toast = useToast();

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
  const totalPages = Math.ceil(mockProducts.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = mockProducts.slice(startIndex, endIndex);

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

  const handleEditProduct = (e, product) => {
    e.stopPropagation();
    console.log('✏️ Editando producto:', product);
    setSelectedProduct(product);
    setShowEditModal(true);
  };

  const handleProductCreated = () => {
    toast.success('✅ Producto creado exitosamente');
    setShowCreateModal(false);
    // Aquí podrías recargar los productos desde el backend
  };

  const handleProductUpdated = () => {
    toast.success('✅ Producto actualizado exitosamente');
    setShowEditModal(false);
    setSelectedProduct(null);
    // Aquí podrías recargar los productos desde el backend
  };
  
  const handleDeleteProduct = (e, product) => {
    e.stopPropagation();
    if (confirm(`¿Estás seguro de eliminar "${product.name}"?`)) {
      // Lógica de eliminación aquí
      toast.success(`🗑️ Producto "${product.name}" eliminado`);
    }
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
      <div className="dashboard-products-grid">
        {currentProducts.map(product => (
          <div key={product.id} style={{ position: 'relative' }}>
            <ProductCard
              product={{
                ...product,
                rating: product.rating || 0,
                reviewCount: product.reviewCount || 0,
                price: product.price,
                originalPrice: product.originalPrice,
                discount: product.discount || 0,
                name: product.name,
                image: product.image
              }}
              formatPrice={formatPrice}
              onClick={() => onProductClick && onProductClick(product)}
            />
            <div style={{
              position: 'absolute',
              top: 8,
              right: 8,
              background: 'rgba(255,255,255,0.85)',
              borderRadius: 8,
              padding: '2px 8px',
              fontSize: 12,
              color: '#374151',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              zIndex: 2
            }}>
              <span title="Vistas">👁️ {product.clicks || 0}</span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 8,
              marginTop: 8
            }}>
              <button className="dashboard-action-btn dashboard-edit-btn" onClick={e => handleEditProduct(e, product)} title="Editar producto">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Editar
              </button>
              <button className="dashboard-action-btn dashboard-delete-btn" onClick={e => handleDeleteProduct(e, product)} title="Eliminar producto">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
      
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
