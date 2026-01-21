import dynamic from 'next/dynamic';
import React, { useState, useEffect } from 'react';
import { dashboardProducts } from '../../src/store/data/dashboardData';
import dynamicStats, { registerProductClick, getProductStats, getAvailableProducts, getChartData, loadStatsFromDB } from '../../src/store/data/dynamicStats';
import CreateProductModal from '../../src/store/view/components/CreateProductModal';
import { ProductCard } from '../../src/features/category/view/components/ProductCard/ProductCard';
import OrganizationSection from './components/OrganizationSection';
import { useToast } from '../../src/shared/components/Toast';

const SellerDashboard = dynamic(() => import('../../src/store/view/pages/SellerDashboard'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px', textAlign: 'center' }}>Cargando Panel de control...</div>
});

const DashboardStats = dynamic(() => import('../../src/store/view/components/DashboardStats'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px' }}>Cargando estadísticas...</div>
});

// Componente de calificación con estrellas
function DashboardStarRating({ rating = 0, maxStars = 5, showCount = false, count = 0 }) {
  const stars = [];
  
  for (let i = 1; i <= maxStars; i++) {
    const isFilled = i <= Math.floor(rating);
    const isHalf = !isFilled && i === Math.ceil(rating) && rating % 1 >= 0.5;
    
    stars.push(
      <span 
        key={i} 
        style={{
          color: isFilled ? '#f59e0b' : isHalf ? '#f59e0b' : '#e5e7eb',
          fontSize: '14px'
        }}
      >
        ★
      </span>
    );
  }
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{ display: 'flex' }}>{stars}</div>
      {showCount && (
        <span style={{ fontSize: '12px', color: '#6b7280' }}>({count})</span>
      )}
    </div>
  );
}

// Componente de productos con ProductCard reutilizado
function ProductsSection({ products, onProductClick }) {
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
  };

  const handleProductUpdated = () => {
    toast.success('✅ Producto actualizado exitosamente');
    setShowEditModal(false);
    setSelectedProduct(null);
  };
  
  const handleDeleteProduct = (e, product) => {
    e.stopPropagation();
    if (confirm(`¿Estás seguro de eliminar "${product.name}"?`)) {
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

// Componente de estadísticas
function StatsSection() {
  const [selectedTimeRange, setSelectedTimeRange] = useState('lastyear');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [statsData, setStatsData] = useState({});
  const [availableProducts, setAvailableProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;
  
  // 🚀 Cargar datos al inicializar
  useEffect(() => {
    loadStatsFromDB();
    setAvailableProducts(getAvailableProducts());
    updateStatsData();
  }, []);

  // 🔄 Actualizar cuando cambien los filtros
  useEffect(() => {
    updateStatsData();
    setCurrentPage(1); // Resetear paginación al cambiar filtros
  }, [selectedProduct, selectedTimeRange]);

  // 📊 Función para actualizar estadísticas
  const updateStatsData = () => {
    setIsLoading(true);
    
    setTimeout(() => {
      const chartData = getChartData(selectedProduct, selectedTimeRange);
      const productStats = getProductStats(selectedProduct, selectedTimeRange);
      
      setStatsData({
        chartData,
        stats: productStats.data || {},
        totalViews: chartData.totalViews || 0,
        averageDaily: chartData.averageDaily || 0,
        growthRate: chartData.growthRate || 0
      });
      
      setIsLoading(false);
    }, 300);
  };
  
  const mockProducts = dashboardProducts;
  
  // Datos dinámicos para las gráficas
  const chartData = statsData.chartData || {
    timeBased: [],
    productViews: []
  };

  const handleTimeRangeChange = (value) => {
    setSelectedTimeRange(value);
  };

  const handleProductChange = (value) => {
    setSelectedProduct(value);
  };

  // 📊 Definir filtros disponibles
  const filters = {
    timeRanges: [
      { value: 'lastweek', label: 'Última semana' },
      { value: 'lastmonth', label: 'Último mes' },
      { value: 'last3months', label: 'Últimos 3 meses' },
      { value: 'last6months', label: 'Últimos 6 meses' },
      { value: 'lastyear', label: 'Último año' }
    ]
  };
  
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  
  // Paginación
  const totalPages = Math.ceil(mockProducts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentProducts = mockProducts.sort((a, b) => b.clicks - a.clicks).slice(startIndex, startIndex + ITEMS_PER_PAGE);
  
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        stars.push(<span key={i} style={{ color: isDark ? '#f4d03f' : '#f59e0b' }}>★</span>);
      } else if (i === Math.ceil(rating) && rating % 1 >= 0.5) {
        stars.push(<span key={i} style={{ color: isDark ? '#f4d03f' : '#f59e0b', opacity: 0.6 }}>★</span>);
      } else {
        stars.push(<span key={i} style={{ color: isDark ? '#4b5563' : '#e5e7eb' }}>★</span>);
      }
    }
    return stars;
  };
  
  return (
    <div style={{ padding: '0.5rem' }}>
      <h2 style={{ margin: '0 0 12px 0', fontSize: '24px', fontWeight: '700', color: isDark ? '#ffffff' : '#1f2937' }}>
        📊 Estadísticas del Dashboard
      </h2>
      
      {/* Filtros */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '16px',
        padding: '12px',
        background: isDark ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.1), rgba(0, 0, 0, 0.3))' : 'linear-gradient(135deg, rgba(201, 162, 39, 0.05), rgba(0, 0, 0, 0.02))',
        borderRadius: '12px',
        border: isDark ? '1px solid rgba(201, 162, 39, 0.3)' : '1px solid rgba(201, 162, 39, 0.2)',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280' }}>
            Período:
          </label>
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            style={{
              padding: '10px 14px',
              border: isDark ? '1px solid #374151' : '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              background: isDark ? '#1a1a1a' : 'white',
              color: isDark ? '#ffffff' : '#1f2937',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            <option value="lastweek">Últimos 7 días</option>
            <option value="lastmonth">Últimos 30 días</option>
            <option value="last3months">Últimos 90 días</option>
            <option value="lastyear">Último año</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280' }}>
            Producto:
          </label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            style={{
              padding: '10px 14px',
              border: isDark ? '1px solid #374151' : '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              background: isDark ? '#1a1a1a' : 'white',
              color: isDark ? '#ffffff' : '#1f2937',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            {availableProducts.map((product) => (
              <option key={product.value} value={product.value}>
                {product.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      {/* KPIs Rediseñados */}
      <div className="stats-kpi-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          background: isDark ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.12), rgba(0, 0, 0, 0.4))' : 'linear-gradient(135deg, rgba(201, 162, 39, 0.08), rgba(0, 0, 0, 0.02))',
          border: isDark ? '1px solid rgba(201, 162, 39, 0.4)' : '1px solid rgba(201, 162, 39, 0.3)',
          borderLeft: '4px solid #c9a227',
          borderRadius: '16px',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.05)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          cursor: 'default'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(201, 162, 39, 0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.05)';
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isDark ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.25), rgba(244, 208, 63, 0.15))' : 'linear-gradient(135deg, rgba(201, 162, 39, 0.15), rgba(244, 208, 63, 0.1))',
            borderRadius: '50%',
            fontSize: '32px'
          }}>👁️</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: isDark ? '#ffffff' : '#1f2937', lineHeight: 1 }}>
              {statsData.totalViews?.toLocaleString('es-CO') || '0'}
            </div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' }}>
              Total Clicks
            </div>
            <div style={{ fontSize: '11px', color: isDark ? '#6b7280' : '#9ca3af', fontWeight: '500', marginTop: '2px' }}>
              {selectedProduct === 'all' ? 'Todos' : 'Seleccionado'}
            </div>
          </div>
        </div>
        
        <div style={{
          background: isDark ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.12), rgba(0, 0, 0, 0.4))' : 'linear-gradient(135deg, rgba(201, 162, 39, 0.08), rgba(0, 0, 0, 0.02))',
          border: isDark ? '1px solid rgba(201, 162, 39, 0.4)' : '1px solid rgba(201, 162, 39, 0.3)',
          borderLeft: '4px solid #c9a227',
          borderRadius: '16px',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.05)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          cursor: 'default'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(201, 162, 39, 0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.05)';
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isDark ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.25), rgba(244, 208, 63, 0.15))' : 'linear-gradient(135deg, rgba(201, 162, 39, 0.15), rgba(244, 208, 63, 0.1))',
            borderRadius: '50%',
            fontSize: '32px'
          }}>📈</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: isDark ? '#ffffff' : '#1f2937', lineHeight: 1 }}>
              {statsData.averageDaily || '0'}
            </div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' }}>
              Promedio Diario
            </div>
            <div style={{ fontSize: '11px', color: isDark ? '#6b7280' : '#9ca3af', fontWeight: '500', marginTop: '2px' }}>
              Clicks/día
            </div>
          </div>
        </div>
        
        <div style={{
          background: isDark ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.12), rgba(0, 0, 0, 0.4))' : 'linear-gradient(135deg, rgba(201, 162, 39, 0.08), rgba(0, 0, 0, 0.02))',
          border: isDark ? '1px solid rgba(201, 162, 39, 0.4)' : '1px solid rgba(201, 162, 39, 0.3)',
          borderLeft: '4px solid #c9a227',
          borderRadius: '16px',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.05)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          cursor: 'default'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(201, 162, 39, 0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.05)';
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isDark ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.25), rgba(244, 208, 63, 0.15))' : 'linear-gradient(135deg, rgba(201, 162, 39, 0.15), rgba(244, 208, 63, 0.1))',
            borderRadius: '50%',
            fontSize: '32px'
          }}>🔥</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: isDark ? '#ffffff' : '#1f2937', lineHeight: 1 }}>
              {statsData.growthRate > 0 ? '+' : ''}{statsData.growthRate || 0}%
            </div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' }}>
              Crecimiento
            </div>
            <div style={{ fontSize: '11px', color: isDark ? '#6b7280' : '#9ca3af', fontWeight: '500', marginTop: '2px' }}>
              vs anterior
            </div>
          </div>
        </div>
      </div>
      
      {/* Grid Principal: 2 columnas */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px',
        marginBottom: '16px'
      }}
      className="stats-main-grid">
        {/* Columna Izquierda: Gráfica + Top Productos */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Gráfica */}
          <div style={{
            background: isDark ? '#1a1a1a' : 'white',
            borderRadius: '12px',
            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            boxShadow: isDark ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.05)',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '16px 20px',
              borderBottom: isDark ? '2px solid rgba(201, 162, 39, 0.4)' : '2px solid rgba(201, 162, 39, 0.3)',
              background: isDark ? '#2d2d2d' : '#f8f9fa'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
                📈 Rendimiento en el Tiempo
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: isDark ? '#a0a0a0' : '#6b7280' }}>
                Evolución de visitas en el {selectedTimeRange === 'lastyear' ? 'último año' : 'período seleccionado'}
              </p>
            </div>
          <div style={{ padding: '20px 24px', overflowX: 'auto' }}>
            <svg width="100%" height="200" viewBox="0 0 380 200" preserveAspectRatio="xMidYMid meet" style={{ display: 'block' }}>
              {/* Ejes y cuadrícula */}
              <defs>
                <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3"/>
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05"/>
                </linearGradient>
              </defs>
              
              {/* Cuadrícula horizontal */}
              {[0, 1, 2, 3, 4].map(i => (
                <line
                  key={i}
                  x1="35"
                  y1={20 + (i * 25)}
                  x2="340"
                  y2={20 + (i * 25)}
                  stroke={isDark ? '#374151' : '#e5e7eb'}
                  strokeWidth="0.5"
                />
              ))}
              
              {/* Etiquetas del eje Y */}
              {[1500, 1125, 750, 375, 0].map((value, index) => (
                <text
                  key={index}
                  x="30"
                  y={24 + (index * 25)}
                  textAnchor="end"
                  fontSize="9"
                  fill={isDark ? '#9ca3af' : '#6b7280'}
                >
                  {value}
                </text>
              ))}
              
              {/* Área de la gráfica */}
              <path
                d={chartData.timeBased && chartData.timeBased.length > 0 
                  ? `M 40 ${120 - (chartData.timeBased[0].value / Math.max(...chartData.timeBased.map(p => p.value)) || 1) * 100} ${chartData.timeBased.map((point, index) => 
                    `L ${40 + (index * 50)} ${120 - (point.value / Math.max(...chartData.timeBased.map(p => p.value)) || 1) * 100}`
                  ).join(' ')} L ${40 + (chartData.timeBased.length - 1) * 50} 120 L 40 120 Z`
                  : 'M 40 120 L 40 120 Z'
                }
                fill="url(#areaGradient)"
                stroke="#3b82f6"
                strokeWidth="2"
              />
              
              {/* Puntos en la línea */}
              {chartData.timeBased && chartData.timeBased.map((point, index) => (
                <circle
                  key={index}
                  cx={40 + (index * 50)}
                  cy={120 - (point.value / Math.max(...chartData.timeBased.map(p => p.value)) || 1) * 100}
                  r="3"
                  fill="#3b82f6"
                  stroke="white"
                  strokeWidth="1.5"
                />
              ))}
              
              {/* Etiquetas del eje X */}
              {chartData.timeBased && chartData.timeBased.map((point, index) => (
                <text
                  key={index}
                  x={40 + (index * 50)}
                  y={140}
                  textAnchor="middle"
                  fontSize="10"
                  fill={isDark ? '#9ca3af' : '#6b7280'}
                >
                  {point.label}
                </text>
              ))}
            </svg>
          </div>
        </div>
          
          {/* Top Productos */}
          <div style={{
            background: isDark ? '#1a1a1a' : 'white',
            borderRadius: '12px',
            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            boxShadow: isDark ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.05)',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '16px 20px',
              borderBottom: isDark ? '2px solid rgba(201, 162, 39, 0.4)' : '2px solid rgba(201, 162, 39, 0.3)',
              background: isDark ? '#2d2d2d' : '#f8f9fa'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
                📊 Top 5 Productos
              </h3>
            </div>
            <div style={{ padding: '0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: isDark ? 'rgba(201, 162, 39, 0.12)' : 'rgba(201, 162, 39, 0.08)', borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb' }}>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Producto</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Clics</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Calificación</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Reseñas</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.productViews && chartData.productViews.slice(0, 5).map((product, index) => (
                    <tr key={index} style={{ borderBottom: isDark ? '1px solid #374151' : '1px solid #f3f4f6', transition: 'background 0.2s' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = isDark ? 'rgba(201, 162, 39, 0.08)' : 'rgba(201, 162, 39, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '12px 16px' }}>
                        {index === 0 && <span style={{
                          background: 'linear-gradient(135deg, #c9a227, #f4d03f)',
                          color: '#1a1a1a',
                          fontSize: '10px',
                          fontWeight: '700',
                          padding: '3px 6px',
                          borderRadius: '4px',
                          marginRight: '8px',
                          textTransform: 'uppercase'
                        }}>TOP</span>}
                        <span style={{ fontSize: '14px', fontWeight: '500', color: isDark ? '#ffffff' : '#1f2937' }}>{product.name}</span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center', fontSize: '14px', fontWeight: '600', color: isDark ? '#e0e0e0' : '#374151' }}>{product.views}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', fontSize: '14px' }}>
                          {[1,2,3,4,5].map(star => (
                            <span key={star} style={{ color: star <= 4 ? (isDark ? '#f4d03f' : '#f59e0b') : (isDark ? '#4b5563' : '#e5e7eb') }}>★</span>
                          ))}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center', fontSize: '13px', color: isDark ? '#d1d5db' : '#6b7280' }}>0</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        {/* Columna Derecha: Estadísticas por Producto con Paginación */}
        <div style={{
          background: isDark ? '#1a1a1a' : 'white',
          borderRadius: '12px',
          border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
          boxShadow: isDark ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.05)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: 'fit-content'
        }}>
          <div style={{
            padding: '16px 20px',
            borderBottom: isDark ? '2px solid rgba(201, 162, 39, 0.4)' : '2px solid rgba(201, 162, 39, 0.3)',
            background: isDark ? '#2d2d2d' : '#f8f9fa'
          }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
              📈 Estadísticas por Producto
            </h3>
          </div>
          
          <div style={{ padding: '0', overflowX: 'auto', flex: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: isDark ? 'rgba(201, 162, 39, 0.12)' : 'rgba(201, 162, 39, 0.08)', borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Producto</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Ventas</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Estrellas</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Reseñas</th>
                </tr>
              </thead>
              <tbody>
                {currentProducts.map((product, index) => (
                  <tr key={product.id} style={{ borderBottom: isDark ? '1px solid #374151' : '1px solid #f3f4f6', transition: 'background 0.2s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = isDark ? 'rgba(201, 162, 39, 0.08)' : 'rgba(201, 162, 39, 0.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img 
                          src={product.image} 
                          alt={product.name}
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
                          }}
                        />
                        <span style={{ fontSize: '14px', fontWeight: '500', color: isDark ? '#ffffff' : '#1f2937' }}>
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center', fontSize: '14px', fontWeight: '600', color: isDark ? '#e0e0e0' : '#374151' }}>
                      {product.clicks}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', fontSize: '14px' }}>
                        {renderStars(product.rating)}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center', fontSize: '13px', color: isDark ? '#d1d5db' : '#6b7280' }}>
                      {product.reviewCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Paginación */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              padding: '16px',
              borderTop: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
            }}>
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 16px',
                  background: isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)',
                  color: isDark ? '#c9a227' : '#1f2937',
                  border: isDark ? '1px solid rgba(201, 162, 39, 0.3)' : '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  opacity: currentPage === 1 ? 0.5 : 1,
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== 1) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #c9a227, #f4d03f)';
                    e.currentTarget.style.color = '#1a1a1a';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(201, 162, 39, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== 1) {
                    e.currentTarget.style.background = isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)';
                    e.currentTarget.style.color = isDark ? '#c9a227' : '#1f2937';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                Anterior
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  style={{
                    padding: '8px 12px',
                    background: page === currentPage ? 'linear-gradient(135deg, #c9a227, #f4d03f)' : (isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)'),
                    color: page === currentPage ? '#1a1a1a' : (isDark ? '#c9a227' : '#1f2937'),
                    border: page === currentPage ? '1px solid #c9a227' : (isDark ? '1px solid rgba(201, 162, 39, 0.3)' : '1px solid #d1d5db'),
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: page === currentPage ? '0 4px 8px rgba(201, 162, 39, 0.3)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (page !== currentPage) {
                      e.currentTarget.style.background = 'linear-gradient(135deg, #c9a227, #f4d03f)';
                      e.currentTarget.style.color = '#1a1a1a';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 4px 8px rgba(201, 162, 39, 0.3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (page !== currentPage) {
                      e.currentTarget.style.background = isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)';
                      e.currentTarget.style.color = isDark ? '#c9a227' : '#1f2937';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }
                  }}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 16px',
                  background: isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)',
                  color: isDark ? '#c9a227' : '#1f2937',
                  border: isDark ? '1px solid rgba(201, 162, 39, 0.3)' : '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  opacity: currentPage === totalPages ? 0.5 : 1,
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== totalPages) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #c9a227, #f4d03f)';
                    e.currentTarget.style.color = '#1a1a1a';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(201, 162, 39, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== totalPages) {
                    e.currentTarget.style.background = isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)';
                    e.currentTarget.style.color = isDark ? '#c9a227' : '#1f2937';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                Siguiente
              </button>
            </div>
          )}
        </div>
      </div>
      {/* Estilos responsive */}
      <style jsx>{`
        .stats-section-container {
          padding: 0.5rem;
        }
        
        .stats-kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }
        
        @media (max-width: 1024px) {
          .stats-main-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }
        
        @media (max-width: 768px) {
          .stats-section-container {
            padding: 0.25rem !important;
          }
          
          .stats-kpi-grid {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          
          .stats-filters {
            padding: 10px !important;
            gap: 10px !important;
          }
          
          .filter-item {
            min-width: 100% !important;
          }
          
          h2 {
            font-size: 20px !important;
            margin-bottom: 10px !important;
          }
          
          h3 {
            font-size: 14px !important;
            padding: 12px 16px !important;
          }
          
          table {
            font-size: 12px !important;
          }
          
          table th {
            padding: 8px 10px !important;
            font-size: 10px !important;
          }
          
          table td {
            padding: 10px !important;
          }
          
          table img {
            width: 32px !important;
            height: 32px !important;
          }
        }
        
        @media (max-width: 600px) {
          .stats-kpi-grid > div {
            padding: 16px !important;
          }
          
          .stats-kpi-grid > div > div:first-child {
            width: 50px !important;
            height: 50px !important;
            font-size: 28px !important;
          }
          
          .stats-kpi-grid > div > div:last-child > div:first-child {
            font-size: 24px !important;
          }
          
          .stats-kpi-grid > div > div:last-child > div:nth-child(2) {
            font-size: 12px !important;
          }
          
          h2 {
            font-size: 18px !important;
          }
          
          h3 {
            font-size: 13px !important;
            padding: 10px 12px !important;
          }
          
          table th {
            padding: 6px 8px !important;
            font-size: 9px !important;
          }
          
          table td {
            padding: 8px !important;
            font-size: 11px !important;
          }
          
          table td span {
            font-size: 11px !important;
          }
          
          table img {
            width: 28px !important;
            height: 28px !important;
          }
          
          svg {
            height: 160px !important;
          }
          
          button {
            padding: 6px 10px !important;
            font-size: 11px !important;
          }
        }
        
        @media (max-width: 480px) {
          .stats-section-container {
            padding: 0.125rem !important;
          }
          
          .stats-kpi-grid {
            gap: 10px !important;
          }
          
          .stats-kpi-grid > div {
            padding: 12px !important;
            gap: 12px !important;
          }
          
          .stats-kpi-grid > div > div:first-child {
            width: 45px !important;
            height: 45px !important;
            font-size: 24px !important;
          }
          
          .stats-kpi-grid > div > div:last-child > div:first-child {
            font-size: 20px !important;
          }
          
          .stats-kpi-grid > div > div:last-child > div:nth-child(2) {
            font-size: 11px !important;
          }
          
          .stats-kpi-grid > div > div:last-child > div:nth-child(3) {
            font-size: 10px !important;
          }
          
          h2 {
            font-size: 16px !important;
          }
          
          h3 {
            font-size: 12px !important;
            padding: 8px 10px !important;
          }
          
          table th,
          table td {
            padding: 6px 4px !important;
            font-size: 10px !important;
          }
          
          table td span {
            font-size: 10px !important;
          }
          
          table img {
            width: 24px !important;
            height: 24px !important;
          }
          
          svg {
            height: 140px !important;
          }
          
          button {
            padding: 5px 8px !important;
            font-size: 10px !important;
          }
          
          .stats-main-grid {
            gap: 12px !important;
          }
        }
        
        @media (max-width: 380px) {
          .stats-kpi-grid > div > div:last-child > div:first-child {
            font-size: 18px !important;
          }
          
          h2 {
            font-size: 14px !important;
          }
          
          h3 {
            font-size: 11px !important;
          }
          
          table th,
          table td {
            padding: 4px 2px !important;
            font-size: 9px !important;
          }
          
          table img {
            width: 20px !important;
            height: 20px !important;
          }
          
          button {
            padding: 4px 6px !important;
            font-size: 9px !important;
          }
        }
      `}</style>
    </div>
  );
}

// Componente de suscripción
function SubscriptionSection() {
  return (
    <div className="subscription-section">
      <h2 className="subscription-title">
        Gestión de Suscripción
      </h2>
      <div className="subscription-cards-container">
        <button className="subscription-cta-button primary">
          💳 Historial de Pagos
        </button>
        <button className="subscription-cta-button featured">
          💰 Hacer Pago
        </button>
        <button className="subscription-cta-button secondary">
          👤 Mi Cuenta
        </button>
      </div>
    </div>
  );
}

// Modal elegante para productos
function ProductModal({ product, onClose }) {
  // Cerrar modal con tecla Escape
  React.useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Header del modal */}
        <div className="product-modal-header">
          <img 
            src={product.image}
            alt={product.name}
            className="product-modal-image"
          />
          <button onClick={onClose} className="product-modal-close">
            ✕
          </button>
        </div>

        {/* Contenido del modal */}
        <div className="product-modal-content">
          <h2 className="product-modal-title">{product.name}</h2>

          {/* Calificación y reviews */}
          <div className="product-modal-meta">
            <DashboardStarRating 
              rating={product.rating} 
              showCount={true} 
              count={product.reviewCount}
            />
            <span className="product-modal-views-badge">
              {product.clicks} vistas
            </span>
          </div>

          {/* Descripción */}
          <div className="product-modal-description">
            <h3 className="product-modal-description-title">
              Descripción del Producto
            </h3>
            <p className="product-modal-description-text">
              Este es un excelente producto de alta calidad que ofrece características premium 
              para satisfacer las necesidades de nuestros clientes más exigentes.
            </p>
          </div>

          {/* Estadísticas del producto */}
          <div className="product-modal-stats">
            <div className="product-modal-stat-card blue">
              <div className="product-modal-stat-value blue">
                {product.rating}
              </div>
              <div className="product-modal-stat-label">
                Rating
              </div>
            </div>
            
            <div className="product-modal-stat-card green">
              <div className="product-modal-stat-value green">
                {product.reviewCount}
              </div>
              <div className="product-modal-stat-label">
                Reviews
              </div>
            </div>
            
            <div className="product-modal-stat-card yellow">
              <div className="product-modal-stat-value yellow">
                {product.clicks}
              </div>
              <div className="product-modal-stat-label">
                Vistas
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="product-modal-actions">
            <button onClick={onClose} className="product-modal-btn secondary">
              Cerrar
            </button>
            <button className="product-modal-btn primary">
              Editar Producto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Dashboard principal con navegación
function FunctionalDashboard({ stats, products, activeSection, onSectionChange }) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 🎯 Manejar click en producto con tracking
  const handleProductClick = (product) => {
    // Registrar el click
    const result = registerProductClick(product.id);
    if (result.success) {
      console.log(`🎯 Click registrado en ${product.name}: ${result.productTotal} clicks totales`);
    }
    
    // Abrir modal
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setIsModalOpen(false);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'productos':
        return <ProductsSection products={products} onProductClick={handleProductClick} />;
      case 'estadisticas':
        return <StatsSection />;
      case 'suscripcion':
        return <SubscriptionSection />;
      case 'organizacion':
        return <OrganizationSection />;
      default:
        return <ProductsSection products={products} onProductClick={handleProductClick} />;
    }
  };

  return (
    <div>
      {/* Navegación removida - ahora está en el sidebar */}
      {renderSection()}
      
      {/* Modal del producto */}
      {isModalOpen && selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={closeModal} 
        />
      )}
    </div>
  );
}

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState('productos');
  
  return (
    <SellerDashboard
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <FunctionalDashboard />
    </SellerDashboard>
  );
}
