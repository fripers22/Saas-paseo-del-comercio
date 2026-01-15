import dynamic from 'next/dynamic';
import React, { useState, useEffect } from 'react';
import { dashboardProducts } from '../../src/store/data/dashboardData';
import dynamicStats, { registerProductClick, getProductStats, getAvailableProducts, getChartData, loadStatsFromDB } from '../../src/store/data/dynamicStats';
import CreateProductModal from '../../src/store/view/components/CreateProductModal';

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
function DashboardNavigation({ activeSection, onSectionChange }) {
  const sections = [
    { id: 'productos', label: 'Productos', icon: '📦' },
    { id: 'estadisticas', label: 'Estadísticas', icon: '📊' },
    { id: 'suscripcion', label: 'Suscripción', icon: '💳' }
  ];

  return (
    <div style={{
      display: 'flex',
      gap: '8px',
      marginBottom: '24px',
      borderBottom: '1px solid #e5e7eb',
      paddingBottom: '16px'
    }}>
      {sections.map(section => (
        <button
          key={section.id}
          onClick={() => onSectionChange(section.id)}
          style={{
            padding: '8px 16px',
            border: 'none',
            borderRadius: '6px',
            background: activeSection === section.id ? '#3b82f6' : '#f8f9fa',
            color: activeSection === section.id ? 'white' : '#6b7280',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s'
          }}
        >
          <span>{section.icon}</span>
          {section.label}
        </button>
      ))}
    </div>
  );
}
// Componente de productos con diseño inspirado en category/technology y paginación
function ProductsSection({ products, onProductClick }) {
  const mockProducts = dashboardProducts; // Usar productos mock
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Detectar si es móvil/tablet
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const PRODUCTS_PER_PAGE_DESKTOP = 12; // 4x3 grid - igual que category/food
  const PRODUCTS_PER_PAGE_MOBILE = 6;   // 2x3 grid
  
  const productsPerPage = isMobile ? PRODUCTS_PER_PAGE_MOBILE : PRODUCTS_PER_PAGE_DESKTOP;
  const totalPages = Math.ceil(mockProducts.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = mockProducts.slice(startIndex, endIndex);
  
  const handleCreateProduct = () => {
    // Abrir modal en lugar de navegar a otra página
    setShowCreateModal(true);
  };
  
  const handleProductCreated = (newProduct) => {
    console.log('Nuevo producto creado:', newProduct);
    // Aquí podrías actualizar la lista de productos o refrescar
    // Por ahora solo mostramos un mensaje de éxito
    alert('✅ Producto creado exitosamente');
  };
  
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    // Scroll suave hacia el inicio de la sección de productos
    const productsSection = document.querySelector('.dashboard-products-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  
  // Generar números de página para la paginación
  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  };
  
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  
  // Formatear precio en pesos colombianos
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };
  
  const handleEditProduct = (e, product) => {
    e.stopPropagation();
    console.log('Editar producto:', product);
    // TODO: Implementar lógica de edición
  };
  
  const handleDeleteProduct = (e, product) => {
    e.stopPropagation();
    if (confirm(`¿Estás seguro de que deseas eliminar "${product.name}"?`)) {
      console.log('Eliminar producto:', product);
      // TODO: Implementar lógica de eliminación
    }
  };
  
  return (
    <div className="dashboard-products-section">
      {/* Header con título y botón de crear */}
      <div className="dashboard-products-header">
        <h2 className="dashboard-products-title">
          Gestión de Productos
        </h2>
        <button
          onClick={handleCreateProduct}
          className="dashboard-create-btn"
        >
          <span style={{ fontSize: '16px', fontWeight: 'bold' }}>+</span>
          Crear Producto
        </button>
      </div>
      
      {/* Grid de productos - Estilo Plazas/Tiendas */}
      <div className="dashboard-products-grid">
        {currentProducts.map(product => (
          <article 
            key={product.id} 
            onClick={() => onProductClick && onProductClick(product)}
            className="dashboard-product-card"
          >
            {/* Imagen del producto con badge de descuento */}
            <div className="dashboard-product-image">
              <img 
                src={product.image} 
                alt={product.name}
                loading="lazy"
              />
              {product.discount && (
                <span className="dashboard-product-discount">-{product.discount}%</span>
              )}
            </div>
            
            {/* Contenido del producto */}
            <div className="dashboard-product-content">
              {/* Nombre del producto */}
              <h3 className="dashboard-product-name">
                {product.name}
              </h3>
              
              {/* Descripción del producto */}
              {product.description && (
                <p className="dashboard-product-description">
                  {product.description}
                </p>
              )}
              
              {/* Calificación */}
              <div className="dashboard-product-rating">
                <DashboardStarRating 
                  rating={product.rating} 
                  showCount={true} 
                  count={product.reviewCount} 
                />
              </div>
              
              {/* Precios */}
              <div className="dashboard-product-price-row">
                <span className="dashboard-product-price">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="dashboard-product-original-price">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>
              
              {/* Estadísticas de vistas */}
              <div className="dashboard-product-stats">
                <span className="dashboard-product-views">
                  👁️ {product.clicks} vistas
                </span>
                {product.category && (
                  <span className="dashboard-product-category">
                    📁 {product.category}
                  </span>
                )}
              </div>
              
              {/* Botones de acción - Siempre visibles */}
              <div className="dashboard-product-actions">
                <button 
                  className="dashboard-action-btn dashboard-edit-btn"
                  onClick={(e) => handleEditProduct(e, product)}
                  title="Editar producto"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Editar
                </button>
                <button 
                  className="dashboard-action-btn dashboard-delete-btn"
                  onClick={(e) => handleDeleteProduct(e, product)}
                  title="Eliminar producto"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                  </svg>
                  Eliminar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      
      {/* Modal de Crear Producto */}
      <CreateProductModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onProductCreated={handleProductCreated}
      />
      
      {/* Paginación - igual que category/food */}
      {totalPages > 1 && (
        <div className="pagination-container">
          <button
            className="pagination-btn pagination-btn-prev"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            ‹ Anterior
          </button>
          
          <div className="pagination-numbers">
            {getPageNumbers().map(pageNum => (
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
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Siguiente ›
          </button>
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
  
  // 🚀 Cargar datos al inicializar
  useEffect(() => {
    loadStatsFromDB();
    setAvailableProducts(getAvailableProducts());
    updateStatsData();
  }, []);

  // 🔄 Actualizar cuando cambien los filtros
  useEffect(() => {
    updateStatsData();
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
  
  return (
    <div>
      <h2 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
        📊 Estadísticas de tu Tienda
      </h2>
      
      {/* Filtros */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '12px',
        padding: '8px',
        background: isDark ? '#2d2d2d' : '#f8f9fa',
        borderRadius: '8px',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', fontWeight: '500', color: isDark ? '#a0a0a0' : '#6b7280' }}>
            Período de tiempo:
          </label>
          <select
            value={selectedTimeRange}
            onChange={(e) => handleTimeRangeChange(e.target.value)}
            style={{
              padding: '8px 12px',
              border: isDark ? '1px solid #374151' : '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
              background: isDark ? '#1a1a1a' : 'white',
              color: isDark ? '#ffffff' : '#1f2937',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            {filters.timeRanges.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', fontWeight: '500', color: isDark ? '#a0a0a0' : '#6b7280' }}>
            Producto específico:
          </label>
          <select
            value={selectedProduct}
            onChange={(e) => handleProductChange(e.target.value)}
            style={{
              padding: '8px 12px',
              border: isDark ? '1px solid #374151' : '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
              background: isDark ? '#1a1a1a' : 'white',
              color: isDark ? '#ffffff' : '#1f2937',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            {availableProducts.map((product) => (
              <option key={product.value} value={product.value}>
                {product.label}
              </option>
            ))}
          </select>
        </div>
        
        {isLoading && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            color: '#6b7280'
          }}>
            <div style={{
              width: '16px',
              height: '16px',
              border: '2px solid #e5e7eb',
              borderTop: '2px solid #3b82f6',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            Actualizando...
          </div>
        )}
      </div>
      
      {/* Cards principales de estadísticas */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '8px',
        marginBottom: '12px'
      }} className="stats-kpi-cards">
        {/* Visitas a la tienda */}
        <div style={{
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #3b82f6, #1e40af)',
          color: 'white',
          padding: '10px 8px',
          borderRadius: '8px',
          border: isDark ? '1px solid #374151' : 'none',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '16px', marginBottom: '2px' }}>👁️</div>
          <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '1px' }}>
            {statsData.totalViews?.toLocaleString('es-CO') || '0'}
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>Total Clicks</div>
          <div style={{ fontSize: '9px', marginTop: '2px', opacity: 0.8 }}>
            {selectedProduct === 'all' ? 'Todos' : 'Seleccionado'}
          </div>
        </div>
        
        {/* Total visitas productos */}
        <div style={{
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #10b981, #047857)',
          color: 'white',
          padding: '10px 8px',
          borderRadius: '8px',
          border: isDark ? '1px solid #374151' : 'none',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '16px', marginBottom: '2px' }}>📈</div>
          <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '1px' }}>
            {statsData.averageDaily || '0'}
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>Promedio Diario</div>
          <div style={{ fontSize: '9px', marginTop: '2px', opacity: 0.8 }}>Clicks/día</div>
        </div>
        
        {/* Producto más visto */}
        <div style={{
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
          color: 'white',
          padding: '10px 8px',
          borderRadius: '8px',
          border: isDark ? '1px solid #374151' : 'none',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          gridColumn: '1 / -1',
          maxWidth: '300px',
          margin: '0 auto',
          width: '100%'
        }}>
          <div style={{ fontSize: '16px', marginBottom: '2px' }}>🔥</div>
          <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '1px' }}>
            {statsData.growthRate > 0 ? '+' : ''}{statsData.growthRate || 0}%
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>Crecimiento</div>
          <div style={{ fontSize: '9px', marginTop: '2px', opacity: 0.8 }}>
            vs anterior
          </div>
        </div>
      </div>
      
      {/* Gráficas */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '12px',
        marginBottom: '16px'
      }}>
        {/* Gráfica de área - Visitas por meses */}
        <div style={{
          background: isDark ? '#1a1a1a' : 'white',
          borderRadius: '12px',
          border: isDark ? '1px solid #374151' : 'none',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '20px 24px',
            borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            background: isDark ? '#2d2d2d' : '#f8f9fa'
          }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
              📈 Visitas por Mes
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
        
        {/* Gráfica de barras - Top productos */}
        <div style={{
          background: isDark ? '#1a1a1a' : 'white',
          borderRadius: '12px',
          border: isDark ? '1px solid #374151' : 'none',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '20px 24px',
            borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            background: isDark ? '#2d2d2d' : '#f8f9fa'
          }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
              📊 Top Productos
            </h3>
          </div>
          <div style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {chartData.productViews.slice(0, 5).map((product, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ 
                    width: '6px', 
                    height: '6px', 
                    borderRadius: '50%', 
                    background: product.color 
                  }}></div>
                  <div style={{ fontSize: '11px', width: '70px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {product.name}
                  </div>
                  <div style={{ 
                    flex: 1, 
                    height: '6px', 
                    background: isDark ? '#374151' : '#f1f5f9', 
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${(product.views / Math.max(...chartData.productViews.map(p => p.views))) * 100}%`,
                      height: '100%',
                      background: product.color,
                      borderRadius: '3px'
                    }}></div>
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: '500', color: isDark ? '#e0e0e0' : '#374151', minWidth: '25px', textAlign: 'right' }}>
                    {product.views}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Tabla de visitas por producto */}
      <div style={{
        background: isDark ? '#1a1a1a' : 'white',
        borderRadius: '12px',
        border: isDark ? '1px solid #374151' : 'none',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '12px 16px',
          borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
          background: isDark ? '#2d2d2d' : '#f8f9fa'
        }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
            📈 Estadísticas de Visitas por Producto
          </h3>
        </div>
        
        <div style={{ padding: '0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '400px' }}>
            <thead>
              <tr style={{ background: isDark ? '#2d2d2d' : '#f9fafb', borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb' }}>
                <th style={{ padding: '8px 6px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Producto</th>
                <th style={{ padding: '8px 6px', textAlign: 'center', fontSize: '11px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Clics</th>
                <th style={{ padding: '8px 6px', textAlign: 'center', fontSize: '11px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Calificación</th>
                <th style={{ padding: '8px 6px', textAlign: 'center', fontSize: '11px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Reseñas</th>
              </tr>
            </thead>
            <tbody>
              {mockProducts
                .sort((a, b) => b.clicks - a.clicks)
                .map((product, index) => (
                <tr key={product.id} style={{ 
                  borderBottom: index < mockProducts.length - 1 ? '1px solid #f3f4f6' : 'none',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? '#2d2d2d' : '#f9fafb';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}>
                  <td style={{ padding: '10px 6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <img 
                        src={product.image} 
                        alt={product.name}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          objectFit: 'cover'
                        }}
                      />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: '500', color: isDark ? '#ffffff' : '#1f2937' }}>
                          {product.name}
                        </div>
                        {index === 0 && (
                          <span style={{
                            fontSize: '9px',
                            background: '#10b981',
                            color: 'white',
                            padding: '2px 4px',
                            borderRadius: '8px',
                            fontWeight: '500'
                          }}>TOP</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: isDark ? '#1f2937' : '#1f2937',
                      background: isDark ? '#60a5fa' : '#f0f9ff',
                      padding: '3px 6px',
                      borderRadius: '4px'
                    }}>
                      {product.clicks}
                    </span>
                  </td>
                  <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}>
                      <span style={{ color: '#fbbf24', fontSize: '11px', filter: isDark ? 'brightness(1.3)' : 'none' }}>★</span>
                      <span style={{ fontSize: '12px', fontWeight: '500', color: isDark ? '#ffffff' : '#1f2937' }}>
                        {product.rating}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                    <span style={{ fontSize: '12px', color: isDark ? '#d1d5db' : '#6b7280' }}>
                      {product.reviewCount}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Estilos para animación y responsive */}
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .stats-kpi-cards {
          width: 100%;
          overflow-x: hidden;
        }
        
        @media (max-width: 768px) {
          svg {
            height: 180px !important;
          }
          
          h2 {
            font-size: 20px !important;
          }
          
          h3 {
            font-size: 16px !important;
            padding: 12px 16px !important;
          }
        }
        
        @media (max-width: 768px) {
          .stats-kpi-cards {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 8px !important;
          }
        }
        
        @media (max-width: 480px) {
          .stats-kpi-cards {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 6px !important;
          }
          
          .stats-kpi-cards > div:nth-child(3) {
            grid-column: 1 / -1 !important;
            max-width: 250px !important;
          }
        }
        
        @media (max-width: 480px) {
          svg {
            height: 160px !important;
            width: 100% !important;
          }
          
          h2 {
            font-size: 16px !important;
            margin-bottom: 8px !important;
          }
          
          .stats-kpi-cards > div {
            padding: 8px 6px !important;
          }
          
          table {
            font-size: 11px !important;
            min-width: 100% !important;
          }
          
          table th {
            padding: 6px 4px !important;
            font-size: 10px !important;
          }
          
          table td {
            padding: 8px 4px !important;
          }
          
          table img {
            width: 28px !important;
            height: 28px !important;
          }
          
          div[style*="padding: '12px'"] {
            padding: 8px 4px !important;
          }
          
          div[style*="borderRadius: '12px'"] {
            border-radius: 8px !important;
          }
          }
        }
        
        @media (max-width: 380px) {
          svg {
            height: 120px !important;
          }
          
          h2 {
            font-size: 16px !important;
          }
          
          div[style*="fontSize: '28px'"] {
            font-size: 20px !important;
          }
          
          div[style*="fontSize: '24px'"] {
            font-size: 18px !important;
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
