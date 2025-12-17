import dynamic from 'next/dynamic';
import React, { useState, useEffect } from 'react';
import { dashboardProducts } from '../../src/store/data/dashboardData';
import dynamicStats, { registerProductClick, getProductStats, getAvailableProducts, getChartData, loadStatsFromDB } from '../../src/store/data/dynamicStats';

const SellerDashboard = dynamic(() => import('../../src/store/view/pages/SellerDashboard'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px', textAlign: 'center' }}>Cargando dashboard...</div>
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
    // Navegar a la página de crear producto
    if (typeof window !== 'undefined') {
      window.location.href = '/dashboard/crear-producto';
    }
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
      
      {/* Grid de productos */}
      <div className="dashboard-products-grid">
        {currentProducts.map(product => (
          <article 
            key={product.id} 
            onClick={() => onProductClick && onProductClick(product)}
            className="dashboard-product-card"
          >
            {/* Imagen del producto */}
            <div className="dashboard-product-image">
              <img 
                src={product.image} 
                alt={product.name}
              />
            </div>
            
            {/* Contenido del producto */}
            <div className="dashboard-product-content">
              {/* Nombre del producto */}
              <h3 className="dashboard-product-name">
                {product.name}
              </h3>
              
              {/* Precio del producto */}
              <div className="dashboard-product-price">
                ${product.price?.toLocaleString('es-CO') || 'N/A'}
              </div>
              
              {/* Calificación */}
              <div className="dashboard-product-rating">
                <DashboardStarRating 
                  rating={product.rating} 
                  showCount={true} 
                  count={product.reviewCount} 
                />
              </div>
              
              {/* Estadísticas adicionales */}
              <div className="dashboard-product-footer">
                <span className="dashboard-product-views">
                  {product.clicks} vistas
                </span>
                <button 
                  className="dashboard-product-edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Lógica de edición
                  }}
                >
                  Editar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      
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
      <h2 style={{ margin: '0 0 24px 0', fontSize: '24px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
        📊 Estadísticas de tu Tienda
      </h2>
      
      {/* Filtros */}
      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '24px',
        padding: '16px',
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
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '12px',
        marginBottom: '24px'
      }} className="stats-kpi-cards">
        {/* Visitas a la tienda */}
        <div style={{
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #3b82f6, #1e40af)',
          color: 'white',
          padding: '24px',
          borderRadius: '12px',
          border: isDark ? '1px solid #374151' : 'none',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>�</div>
          <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
            {statsData.totalViews?.toLocaleString('es-CO') || '0'}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Clicks</div>
          <div style={{ fontSize: '12px', marginTop: '8px', opacity: 0.8 }}>
            {selectedProduct === 'all' ? 'Todos los productos' : 'Producto seleccionado'}
          </div>
        </div>
        
        {/* Total visitas productos */}
        <div style={{
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #10b981, #047857)',
          color: 'white',
          padding: '24px',
          borderRadius: '12px',
          border: isDark ? '1px solid #374151' : 'none',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>�</div>
          <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
            {statsData.averageDaily || '0'}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Promedio Diario</div>
          <div style={{ fontSize: '12px', marginTop: '8px', opacity: 0.8 }}>Clicks por día</div>
        </div>
        
        {/* Producto más visto */}
        <div style={{
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
          color: 'white',
          padding: '24px',
          borderRadius: '12px',
          border: isDark ? '1px solid #374151' : 'none',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>�</div>
          <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
            {statsData.growthRate > 0 ? '+' : ''}{statsData.growthRate || 0}%
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Tasa de Crecimiento</div>
          <div style={{ fontSize: '12px', marginTop: '8px', opacity: 0.8 }}>
            vs período anterior
          </div>
        </div>
      </div>
      
      {/* Gráficas */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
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
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
              📈 Visitas por Mes
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: isDark ? '#a0a0a0' : '#6b7280' }}>
              Evolución de visitas en el {selectedTimeRange === 'lastyear' ? 'último año' : 'período seleccionado'}
            </p>
          </div>
          <div style={{ padding: '24px' }}>
            <svg width="100%" height="250" style={{ overflow: 'visible' }}>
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
                  x1="50"
                  y1={40 + (i * 40)}
                  x2="95%"
                  y2={40 + (i * 40)}
                  stroke="#f1f5f9"
                  strokeWidth="1"
                />
              ))}
              
              {/* Área de la gráfica */}
              <path
                d={chartData.timeBased && chartData.timeBased.length > 0 
                  ? `M 50 ${200 - (chartData.timeBased[0].value / Math.max(...chartData.timeBased.map(p => p.value)) || 1) * 160} ${chartData.timeBased.map((point, index) => 
                    `L ${50 + (index * 60)} ${200 - (point.value / Math.max(...chartData.timeBased.map(p => p.value)) || 1) * 160}`
                  ).join(' ')} L ${50 + (chartData.timeBased.length - 1) * 60} 200 L 50 200 Z`
                  : 'M 50 200 L 50 200 Z'
                }
                fill="url(#areaGradient)"
                stroke="#3b82f6"
                strokeWidth="2"
              />
              
              {/* Puntos en la línea */}
              {chartData.timeBased && chartData.timeBased.map((point, index) => (
                <circle
                  key={index}
                  cx={50 + (index * 60)}
                  cy={200 - (point.value / Math.max(...chartData.timeBased.map(p => p.value)) || 1) * 160}
                  r="4"
                  fill="#3b82f6"
                  stroke="white"
                  strokeWidth="2"
                />
              ))}
              
              {/* Etiquetas del eje X */}
              {chartData.timeBased && chartData.timeBased.map((point, index) => (
                <text
                  key={index}
                  x={50 + (index * 60)}
                  y={220}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#6b7280"
                >
                  {point.label}
                </text>
              ))}
              
              {/* Etiquetas del eje Y */}
              {[0, 375, 750, 1125, 1500].map((value, index) => (
                <text
                  key={index}
                  x="40"
                  y={205 - (index * 40)}
                  textAnchor="end"
                  fontSize="12"
                  fill="#6b7280"
                >
                  {value}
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
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
              📊 Top Productos
            </h3>
          </div>
          <div style={{ padding: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {chartData.productViews.slice(0, 5).map((product, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ 
                    width: '8px', 
                    height: '8px', 
                    borderRadius: '50%', 
                    background: product.color 
                  }}></div>
                  <div style={{ fontSize: '12px', width: '80px', overflow: 'hidden' }}>
                    {product.name}
                  </div>
                  <div style={{ 
                    flex: 1, 
                    height: '8px', 
                    background: isDark ? '#374151' : '#f1f5f9', 
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${(product.views / Math.max(...chartData.productViews.map(p => p.views))) * 100}%`,
                      height: '100%',
                      background: product.color,
                      borderRadius: '4px'
                    }}></div>
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: '500', color: isDark ? '#e0e0e0' : '#374151', minWidth: '30px' }}>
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
          padding: '20px 24px',
          borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
          background: isDark ? '#2d2d2d' : '#f8f9fa'
        }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
            📈 Estadísticas de Visitas por Producto
          </h3>
        </div>
        
        <div style={{ padding: '0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '500px' }}>
            <thead>
              <tr style={{ background: isDark ? '#2d2d2d' : '#f9fafb', borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb' }}>
                <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Producto</th>
                <th style={{ padding: '12px 24px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Clicks</th>
                <th style={{ padding: '12px 24px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Rating</th>
                <th style={{ padding: '12px 24px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Reviews</th>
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
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img 
                        src={product.image} 
                        alt={product.name}
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '6px',
                          objectFit: 'cover'
                        }}
                      />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: isDark ? '#ffffff' : '#1f2937' }}>
                          {product.name}
                        </div>
                        {index === 0 && (
                          <span style={{
                            fontSize: '10px',
                            background: '#10b981',
                            color: 'white',
                            padding: '2px 6px',
                            borderRadius: '10px',
                            fontWeight: '500'
                          }}>MÁS VISTO</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                    <span style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#1f2937',
                      background: '#f0f9ff',
                      padding: '4px 8px',
                      borderRadius: '6px'
                    }}>
                      {product.clicks}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                      <span style={{ color: '#fbbf24', fontSize: '12px' }}>★</span>
                      <span style={{ fontSize: '13px', fontWeight: '500', color: '#1f2937' }}>
                        {product.rating}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>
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
        
        @media (max-width: 600px) {
          .stats-kpi-cards {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
        }
        
        @media (max-width: 480px) {
          svg {
            height: 150px !important;
            width: 100% !important;
          }
          
          h2 {
            font-size: 18px !important;
            margin-bottom: 16px !important;
          }
          
          div[style*="padding: 24px"] {
            padding: 12px !important;
          }
          
          div[style*="padding: 20px 24px"] {
            padding: 12px 16px !important;
          }
          
          div[style*="fontSize: '28px'"] {
            font-size: 24px !important;
          }
          
          div[style*="fontSize: '24px'"] {
            font-size: 20px !important;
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
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  
  return (
    <div>
      <h2 style={{ margin: '0 0 20px 0', fontSize: '24px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
        Gestión de Suscripción
      </h2>
      <div style={{
        display: 'grid',
        gap: '16px',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))'
      }}>
        <button style={{
          padding: '20px',
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
          color: 'white',
          border: isDark ? '1px solid #374151' : 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: 'pointer',
          textAlign: 'center',
          transition: 'all 0.3s ease'
        }}>
          💳 Historial de Pagos
        </button>
        <button style={{
          padding: '20px',
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #10b981, #047857)',
          color: 'white',
          border: isDark ? '1px solid #374151' : 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: 'pointer',
          textAlign: 'center',
          transition: 'all 0.3s ease'
        }}>
          💰 Hacer Pago
        </button>
        <button style={{
          padding: '20px',
          background: isDark ? '#2d2d2d' : 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
          color: 'white',
          border: isDark ? '1px solid #374151' : 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: 'pointer',
          textAlign: 'center',
          transition: 'all 0.3s ease'
        }}>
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
    document.body.style.overflow = 'hidden'; // Prevenir scroll del body
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
        backdropFilter: 'blur(8px)'
      }}
      onClick={onClose}
    >
      <div 
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          maxWidth: '600px',
          width: '100%',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
          transform: 'scale(1)',
          animation: 'modalSlideIn 0.3s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del modal */}
        <div style={{
          position: 'relative',
          padding: '0',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <img 
            src={product.image}
            alt={product.name}
            style={{
              width: '100%',
              height: '300px',
              objectFit: 'cover',
              borderRadius: '20px 20px 0 0'
            }}
          />
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'rgba(0, 0, 0, 0.5)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              fontSize: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
              backdropFilter: 'blur(10px)'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(0, 0, 0, 0.7)';
              e.target.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(0, 0, 0, 0.5)';
              e.target.style.transform = 'scale(1)';
            }}
          >
            ✕
          </button>
        </div>

        {/* Contenido del modal */}
        <div style={{ padding: '32px' }}>
          {/* Título del producto */}
          <h2 style={{
            margin: '0 0 16px 0',
            fontSize: '28px',
            fontWeight: '700',
            color: '#1f2937',
            lineHeight: '1.3'
          }}>
            {product.name}
          </h2>

          {/* Calificación y reviews */}
          <div style={{ 
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <DashboardStarRating 
              rating={product.rating} 
              showCount={true} 
              count={product.reviewCount}
            />
            <span style={{
              fontSize: '14px',
              color: '#6b7280',
              padding: '4px 12px',
              background: '#f3f4f6',
              borderRadius: '20px'
            }}>
              {product.clicks} vistas
            </span>
          </div>

          {/* Descripción */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '12px'
            }}>
              Descripción del Producto
            </h3>
            <p style={{
              fontSize: '16px',
              lineHeight: '1.6',
              color: '#6b7280',
              margin: 0
            }}>
              Este es un excelente producto de alta calidad que ofrece características premium 
              para satisfacer las necesidades de nuestros clientes más exigentes.
            </p>
          </div>

          {/* Estadísticas del producto */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '16px',
            marginBottom: '32px'
          }}>
            <div style={{
              textAlign: 'center',
              padding: '16px',
              background: '#f8fafc',
              borderRadius: '12px'
            }}>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#3b82f6',
                marginBottom: '4px'
              }}>
                {product.rating}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#6b7280',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Rating
              </div>
            </div>
            
            <div style={{
              textAlign: 'center',
              padding: '16px',
              background: '#f0fdf4',
              borderRadius: '12px'
            }}>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#16a34a',
                marginBottom: '4px'
              }}>
                {product.reviewCount}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#6b7280',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Reviews
              </div>
            </div>
            
            <div style={{
              textAlign: 'center',
              padding: '16px',
              background: '#fffbeb',
              borderRadius: '12px'
            }}>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#d97706',
                marginBottom: '4px'
              }}>
                {product.clicks}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#6b7280',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Vistas
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'flex-end'
          }}>
            <button
              onClick={onClose}
              style={{
                padding: '12px 24px',
                background: '#f3f4f6',
                color: '#374151',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#e5e7eb';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#f3f4f6';
              }}
            >
              Cerrar
            </button>
            
            <button
              style={{
                padding: '12px 24px',
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#2563eb';
                e.target.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#3b82f6';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              Editar Producto
            </button>
          </div>
        </div>
      </div>

      {/* Estilos de animación */}
      <style jsx>{`
        @keyframes modalSlideIn {
          from {
            transform: scale(0.95) translateY(-10px);
            opacity: 0;
          }
          to {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
        }
      `}</style>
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
