/**
 * 🎯 DASHBOARD PROFESIONAL SHEIN - Versión Refactorizada y Responsiva
 * Dashboard limpio y modular para tienda de moda con grid responsivo
 * Elimina espacios en blanco, productos organizados por columnas
 * OPTIMIZADO PARA PRODUCCIÓN CON useCallback
 */

// import DashboardStats from "../components/DashboardStats";
import SidebarDashboard from "../../../../store/view/components/SidebarDashboard";
import ProfileImageUploader from "../../../../store/view/components/ProfileImageUploader";
import CategoryFilter from "../../../../store/view/components/dashboard/CategoryFilter/CategoryFilter";
import { CreateProductModal } from "../../../store/view/pages/components/CreateProductModal";
import { sheinProducts, sheinCategories } from "../../../../store/data";
import { buildImageUrl } from '@/shared/utils/imageTransform';
// CSS importado en _app.jsx
import React, { useState, useCallback, useMemo } from "react";
import { getProductByIdUseCase } from '../../application/use-cases/products-dashboard.use-case';

// 🎴 COMPONENTE PRODUCT GRID RESPONSIVO OPTIMIZADO
const ProductGrid = React.memo(({ products, onEditProduct, onDeleteProduct, onProductClick, onEditClick }) => {
  const formatPrice = useCallback(price => 
    new Intl.NumberFormat('es-CO', { 
      style: 'currency', 
      currency: 'COP', 
      minimumFractionDigits: 0 
    }).format(price), []);
    
  const getStockStatus = useCallback(stock => {
    if (stock === 0) return { text: 'Agotado', class: 'out-of-stock' };
    if (stock < 10) return { text: 'Pocas unidades', class: 'low-stock' };
    return { text: 'En stock', class: 'in-stock' };
  }, []);

  const handleProductCardClick = useCallback((product) => {
    onProductClick(product);
  }, [onProductClick]);

  const handleEditClick = useCallback((e, product) => {
    e.stopPropagation();
    onEditClick && onEditClick(product);
  }, [onEditClick]);

  const handleDeleteClick = useCallback((e, productId) => {
    e.stopPropagation();
    if (window.confirm('¿Eliminar?')) {
      onDeleteProduct(productId);
    }
  }, [onDeleteProduct]);

  if (products.length === 0) {
    return <div className="no-products"><div className="no-products-icon">📦</div><h3>No hay productos</h3><p>Agrega productos para comenzar a vender</p></div>;
  }

  return (
    <>
      <div className="products-grid-responsive">
        {products.map(product => {
          const stockStatus = getStockStatus(product.stock);
          return (
            <div key={product.id} className="product-card-responsive" onClick={() => handleProductCardClick(product)}>
              <div className="product-image-container-responsive">
                <img src={buildImageUrl(product.image, 'small')} alt={product.name} className="product-image-responsive" />
                <div className={`stock-badge-responsive ${stockStatus.class}`}>{stockStatus.text}</div>
                <div className="product-actions-overlay">
                  <button className="action-btn edit" onClick={e => handleEditClick(e, product)}>✏️</button>
                  <button className="action-btn delete" onClick={e => handleDeleteClick(e, product.id)}>🗑️</button>
                </div>
              </div>
              <div className="product-info-responsive">
                <h3 className="product-name-responsive">{product.name}</h3>
                <p className="product-price-responsive">{formatPrice(product.price)}</p>
                <div className="product-meta-responsive">
                  <span className="rating">{'⭐'.repeat(Math.floor(product.rating))} ({product.rating})</span>
                  <span className="category">{sheinCategories.find(cat => cat.id === product.category)?.icon} {product.category}</span>
                </div>
                <div className="product-stats-responsive">
                  <span>💰 {product.sales} vendidos</span>
                  <span>👀 {product.views} vistas</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
});

// ➕ MODAL SIMPLE PARA AGREGAR PRODUCTOS
const AddProductModal = ({ open, onClose, onAdd }) => {
  const [form, setForm] = useState({ name: "", price: "", image: "", category: "", stock: "" });
  
  const handleFormChange = useCallback((field, value) => {
    setForm(f => ({ ...f, [field]: value }));
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.image || !form.category) return;
    onAdd({ 
      ...form, 
      price: Number(form.price), 
      stock: Number(form.stock) || 0, 
      id: Date.now(), 
      rating: 4.0, 
      reviewCount: 0, 
      sales: 0, 
      views: 0, 
      sizes: ['S', 'M', 'L'], 
      colors: ['Negro'], 
      tags: [form.category] 
    });
    setForm({ name: "", price: "", image: "", category: "", stock: "" });
    onClose();
  }, [form, onAdd, onClose]);

  const handleModalClick = useCallback((e) => {
    e.stopPropagation();
  }, []);

  if (!open) return null;
  
  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-modal-responsive" onClick={handleModalClick}>
        <h2>➕ Agregar producto</h2>
        <form onSubmit={handleSubmit}>
          <input 
            placeholder="Nombre del producto" 
            value={form.name} 
            onChange={e => handleFormChange('name', e.target.value)} 
            required 
          />
          <input 
            type="number" 
            placeholder="Precio" 
            value={form.price} 
            onChange={e => handleFormChange('price', e.target.value)} 
            required 
          />
          <input 
            placeholder="URL de imagen" 
            value={form.image} 
            onChange={e => handleFormChange('image', e.target.value)} 
            required 
          />
          <select 
            value={form.category} 
            onChange={e => handleFormChange('category', e.target.value)} 
            required
          >
            <option value="">Selecciona categoría</option>
            {sheinCategories.slice(1).map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
          <input 
            type="number" 
            placeholder="Stock" 
            value={form.stock} 
            onChange={e => handleFormChange('stock', e.target.value)} 
          />
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="submit">✨ Agregar</button>
            <button type="button" onClick={onClose}>❌ Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 👁️ MODAL PARA VER DETALLES DEL PRODUCTO
const ProductDetailModal = ({ product, onClose, onEdit, onDelete }) => {
  const handleModalClick = useCallback((e) => {
    e.stopPropagation();
  }, []);

  const handleEditClick = useCallback(() => {
    onEdit(product);
    onClose();
  }, [product, onEdit, onClose]);

  const handleDeleteClick = useCallback(() => {
    if (window.confirm(`¿Estás seguro de eliminar "${product.name}"?`)) {
      onDelete(product.id);
      onClose();
    }
  }, [product, onDelete, onClose]);

  const formatPrice = useCallback((price) => {
    const formatted = new Intl.NumberFormat('es-CO', { 
      minimumFractionDigits: 0 
    }).format(price);
    return `$${formatted} COP`;
  }, []);

  const getStockStatus = useCallback((stock) => {
    if (stock === 0) return { text: 'Agotado', class: 'out-of-stock', color: '#dc3545' };
    if (stock < 10) return { text: 'Pocas unidades', class: 'low-stock', color: '#ffc107' };
    return { text: 'En stock', class: 'in-stock', color: '#28a745' };
  }, []);

  if (!product) return null;

  const stockStatus = getStockStatus(product.stock);

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-detail-modal" onClick={handleModalClick}>
        <div className="product-detail-header">
          <h2>👁️ Detalles del Producto</h2>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>
        
        <div className="product-detail-content">
          <div className="product-detail-image">
            <img src={buildImageUrl(product.image, 'small')} alt={product.name} />
            <div className={`stock-badge ${stockStatus.class}`} style={{ backgroundColor: stockStatus.color }}>
              {stockStatus.text}
            </div>
          </div>
          
          <div className="product-detail-info">
            <h3 className="product-detail-name">{product.name}</h3>
            <div className="product-detail-price">{formatPrice(product.price)}</div>
            
            <div className="product-detail-stats">
              <div className="stat-item">
                <span className="stat-label">📦 Stock:</span>
                <span className="stat-value">{product.stock} unidades</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">💰 Ventas:</span>
                <span className="stat-value">{product.sales} vendidos</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">👁️ Vistas:</span>
                <span className="stat-value">{product.views} vistas</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">🏷️ Categoría:</span>
                <span className="stat-value">{product.category}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">⭐ Valoración:</span>
                <span className="stat-value">{product.rating}/5 ({product.reviews} reseñas)</span>
              </div>
            </div>
            
            <div className="product-detail-actions">
              <button 
                className="action-btn-detail edit" 
                onClick={handleEditClick}
              >
                ✏️ Editar Producto
              </button>
              <button 
                className="action-btn-detail delete" 
                onClick={handleDeleteClick}
              >
                🗑️ Eliminar Producto
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 🎯 COMPONENTE PRINCIPAL DEL DASHBOARD
const DashboardHomePage = () => {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState(sheinProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [productClicks, setProductClicks] = useState({});
  
  // Estados para el modal de detalles
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // Estados para el modal de edición
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // 📊 Calcular estadísticas dinámicas y métricas reales
  const calculateStats = useCallback(() => {
    const totalSales = products.reduce((sum, product) => sum + product.sales, 0);
    const totalViews = products.reduce((sum, product) => sum + product.views, 0);
    const totalRevenue = products.reduce((sum, product) => sum + (product.price * product.sales), 0);
    const averageRating = products.length > 0 
      ? products.reduce((sum, product) => sum + product.rating, 0) / products.length 
      : 0;
    const topProduct = products.reduce((top, product) => product.sales > top.sales ? product : top, products[0]);
    const totalClicks = Object.values(productClicks).reduce((a, b) => a + b, 0);
    
    // Calcular el producto más clickeado
    const mostClickedProductId = Object.keys(productClicks).reduce((a, b) => 
      productClicks[a] > productClicks[b] ? a : b, Object.keys(productClicks)[0]
    );
    const mostClickedProduct = products.find(p => p.id === parseInt(mostClickedProductId));

    return {
      totalProducts: products.length,
      totalSales,
      totalViews,
      totalRevenue,
      averageRating,
      topProduct: topProduct?.name || 'Sin datos',
      topProductClicks: totalClicks,
      salesGrowth: Math.floor(Math.random() * 20) + 5, // Simular crecimiento 5-25%
      viewsGrowth: Math.floor(Math.random() * 15) + 3, // Simular crecimiento 3-18%
      productsSold: Math.floor(Math.random() * 30) + 10 // Simular 10-40 vendidos hoy
    };
  }, [products, productClicks]);

  // 🔍 Filtrar productos por categoría y búsqueda (optimizado con useMemo)
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = selectedCategory === 'todos' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase()) ||
                           product.description.toLowerCase().includes(search.toLowerCase()) ||
                           product.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, search]);

  // HANDLERS OPTIMIZADOS CON useCallback
  const handleAddProduct = useCallback((product) => {
    setProducts(p => [...p, product]);
  }, []);
  
  const handleEditProduct = useCallback((updated) => {
    setProducts(p => p.map(prod => prod.id === updated.id ? { ...prod, ...updated } : prod));
  }, []);
  
  const handleDeleteProduct = useCallback((id) => {
    setProducts(p => p.filter(prod => prod.id !== id));
    setProductClicks(clicks => {
      const copy = { ...clicks };
      delete copy[id];
      return copy;
    });
  }, []);

  const handleProductClick = useCallback((product) => {
    setProductClicks(clicks => ({
      ...clicks,
      [product.id]: (clicks[product.id] || 0) + 1
    }));
    setSelectedProduct(product);
    setShowDetailModal(true);
  }, []);

  const handleEditFromDetail = useCallback(async (product) => {
    try {
      console.log('🔄 Cargando producto completo para edición. ID:', product.id);
      console.log('📦 Producto resumido actual:', product);
      
      const result = await getProductByIdUseCase(product.id);
      console.log('📡 Respuesta del use-case:', result);
      
      if (result.success && result.product) {
        console.log('✅ Producto completo recibido de la API');
        console.log('🔍 Campos del producto completo:', Object.keys(result.product));
        console.log('📋 Detalles del producto:', {
          nombre: result.product.name || result.product.nombre,
          descripcion: result.product.description || result.product.descripcion,
          precio: result.product.price || result.product.precio_base,
          stock: result.product.stock || result.product.cantidad,
          estado: result.product.status || result.product.estado,
          imagenes: result.product.images?.length || 0,
          etiquetas: result.product.etiquetas?.length || result.product.simpleTags?.length || 0,
          caracteristicas: result.product.caracteristicas?.length || result.product.customDetails?.length || 0
        });
        setEditingProduct(result.product);
      } else {
        console.warn('⚠️ No se pudo cargar el producto completo, usando datos resumidos');
        console.warn('❌ result.success:', result.success);
        console.warn('❌ result.product:', result.product);
        setEditingProduct(product);
      }
      setShowEditModal(true);
    } catch (error) {
      console.error('❌ Error al cargar producto completo:', error);
      console.error('❌ Stack:', error.stack);
      setEditingProduct(product);
      setShowEditModal(true);
    }
  }, []);

  const handleEditSubmit = useCallback((updatedProduct) => {
    handleEditProduct(updatedProduct);
    setShowEditModal(false);
    setEditingProduct(null);
  }, [handleEditProduct]);

  const handleLogout = useCallback(() => {
    if (window.confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      // Aquí puedes agregar la lógica de logout
      console.log('Cerrando sesión...');
      // Ejemplo: navigate('/login');
    }
  }, []);

  // HANDLERS DE MODAL OPTIMIZADOS
  const handleOpenAddModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const handleCloseAddModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setShowDetailModal(false);
    setSelectedProduct(null);
  }, []);

  const handleCloseEditModal = useCallback(() => {
    setShowEditModal(false);
    setEditingProduct(null);
  }, []);

  // HANDLERS DE FILTROS OPTIMIZADOS
  const handleCategorySelect = useCallback((category) => {
    setSelectedCategory(category);
  }, []);

  const handleSearchChange = useCallback((searchValue) => {
    setSearch(searchValue);
  }, []);

  const stats = useMemo(() => calculateStats(), [calculateStats]);

  return (
    <div className="dashboard-layout-with-sidebar">
      {/* 📱 SIDEBAR CON NAVEGACIÓN COMPLETA */}
      <SidebarDashboard 
        onLogout={handleLogout}
        profileImageComponent={<ProfileImageUploader />}
      />

      {/* 🏠 ÁREA PRINCIPAL DEL DASHBOARD */}
      <div className="dashboard-main-content">
        {/* 🌟 HEADER DE SHEIN */}
        <div className="shein-brand-header">
          <h1 className="shein-title">
            <span className="brand-icon">🛍️</span>
            SHEIN Dashboard
          </h1>
          <p className="brand-subtitle">Moda que inspira • Plaza Moda - Nivel 2, Local 201</p>
        </div>

        {/* 📊 ESTADÍSTICAS PRINCIPALES */}
        <div className="dashboard-stats-section">
          {/* <DashboardStats stats={stats} /> */}
          <div style={{padding: '20px', background: '#f5f5f5', borderRadius: '8px', margin: '20px 0'}}>
            📊 Estadísticas temporalmente deshabilitadas para debugging
          </div>
        </div>

        {/* 🔍 FILTROS DE CATEGORÍA */}
        <div className="dashboard-filters-section">
          <CategoryFilter 
            categories={sheinCategories}
            selectedCategory={selectedCategory}
            onCategorySelect={handleCategorySelect}
          />
        </div>

        {/* 🛍️ GRID DE PRODUCTOS RESPONSIVO */}
        <div className="dashboard-products-section">
          <div className="section-header-responsive">
            <h2 className="section-title-responsive">
              <span className="section-icon">👗</span>
              {selectedCategory === 'todos' ? 'Todos los productos' : 
               sheinCategories.find(cat => cat.id === selectedCategory)?.name}
              <span className="products-count">({filteredProducts.length})</span>
            </h2>
            <button 
              className="add-product-btn-responsive" 
              onClick={handleOpenAddModal}
            >
              <span className="btn-icon">➕</span>
              Agregar producto
            </button>
          </div>
          
          <ProductGrid
            products={filteredProducts}
            onEditProduct={handleEditProduct}
            onDeleteProduct={handleDeleteProduct}
            onProductClick={handleProductClick}
            onEditClick={handleEditFromDetail}
          />
        </div>

        {/* ➕ MODAL PARA AGREGAR PRODUCTOS */}
        <AddProductModal 
          open={modalOpen} 
          onClose={handleCloseAddModal} 
          onAdd={handleAddProduct} 
        />

        {/* 👁️ MODAL PARA VER DETALLES DEL PRODUCTO */}
        {showDetailModal && (
          <ProductDetailModal
            product={selectedProduct}
            onClose={handleCloseDetailModal}
            onEdit={handleEditFromDetail}
            onDelete={handleDeleteProduct}
          />
        )}

        {/* ✏️ MODAL PARA EDITAR PRODUCTOS */}
        {showEditModal && editingProduct && (
          <CreateProductModal
            isOpen={showEditModal}
            onClose={handleCloseEditModal}
            editMode={true}
            initialProduct={editingProduct}
            onProductCreated={() => {
              // Recargar productos después de editar
              console.log('✅ Producto editado exitosamente');
              handleCloseEditModal();
              // Aquí podrías agregar lógica para recargar la lista
            }}
          />
        )}
      </div>
    </div>
  );
};

export default DashboardHomePage;
