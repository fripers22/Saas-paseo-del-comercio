import React, { useState, useEffect } from "react";
import { ComposedChart, Line, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import './DashboardStatsPage.css';

// TODO: Reemplazar con API call a /api/dashboard/stats
const fetchKPIs = (filters) => {
  return {
    totalClicks: 16390,
    averageDaily: 45,
    growth: 8,
    totalRevenue: 589500,
    totalSales: 847,
    conversionRate: 9.46
  };
};

// TODO: Reemplazar con API call a /api/dashboard/chart
const fetchChartData = (filters) => {
  const periods = {
    '7d': ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    '30d': ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    '90d': ['Mes 1', 'Mes 2', 'Mes 3'],
    '1y': ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  };
  
  const labels = periods[filters.period] || periods['30d'];
  return labels.map((label, i) => ({
    name: label,
    ventas: Math.floor(Math.random() * 100) + 50,
    ingresos: Math.floor(Math.random() * 150000) + 50000,
    clicks: Math.floor(Math.random() * 500) + 200
  }));
};

// TODO: Reemplazar con API call a /api/dashboard/products
const fetchProductStats = (page, filters) => {
  const mockProducts = [
    { id: 1, name: 'iPhone 14 Pro', image: '/assets/StoreLogos/logo1.webp', sales: 145, revenue: 217500000, rating: 4.8, reviews: 89 },
    { id: 2, name: 'MacBook Air M2', image: '/assets/StoreLogos/logo2.webp', sales: 98, revenue: 196000000, rating: 4.9, reviews: 67 },
    { id: 3, name: 'AirPods Pro 2', image: '/assets/StoreLogos/logo3.webp', sales: 234, revenue: 93600000, rating: 4.7, reviews: 156 },
    { id: 4, name: 'iPad Pro 12.9"', image: '/assets/StoreLogos/logo4.webp', sales: 76, revenue: 152000000, rating: 4.6, reviews: 45 },
    { id: 5, name: 'Apple Watch Series 8', image: '/assets/StoreLogos/logo5.webp', sales: 189, revenue: 132300000, rating: 4.5, reviews: 112 },
    { id: 6, name: 'Magic Keyboard', image: '/assets/StoreLogos/logo6.webp', sales: 56, revenue: 16800000, rating: 4.4, reviews: 34 },
    { id: 7, name: 'Studio Display', image: '/assets/StoreLogos/logo7.webp', sales: 23, revenue: 46000000, rating: 4.3, reviews: 19 },
    { id: 8, name: 'HomePod mini', image: '/assets/StoreLogos/logo1.webp', sales: 145, revenue: 21750000, rating: 4.2, reviews: 78 },
    { id: 9, name: 'AirTag Pack', image: '/assets/StoreLogos/logo2.webp', sales: 298, revenue: 29800000, rating: 4.6, reviews: 201 },
    { id: 10, name: 'MagSafe Charger', image: '/assets/StoreLogos/logo3.webp', sales: 412, revenue: 20600000, rating: 4.1, reviews: 267 },
    { id: 11, name: 'iPhone 13', image: '/assets/StoreLogos/logo4.webp', sales: 167, revenue: 167000000, rating: 4.7, reviews: 134 },
    { id: 12, name: 'Mac Mini M2', image: '/assets/StoreLogos/logo5.webp', sales: 45, revenue: 67500000, rating: 4.8, reviews: 38 },
  ];
  
  return mockProducts.sort((a, b) => b.revenue - a.revenue);
};

// TODO: Reemplazar con API call a /api/dashboard/top-products
const fetchTopProducts = (filters) => {
  return [
    { name: 'iPhone 14 Pro', clicks: 1245, rating: 4.8, reviews: 89 },
    { name: 'MacBook Air M2', clicks: 987, rating: 4.9, reviews: 67 },
    { name: 'AirPods Pro 2', clicks: 856, rating: 4.7, reviews: 156 },
    { name: 'iPad Pro', clicks: 734, rating: 4.6, reviews: 45 },
    { name: 'Apple Watch S8', clicks: 623, rating: 4.5, reviews: 112 }
  ];
};

const DashboardStatsPage = ({ stats, products }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [filters, setFilters] = useState({ period: '30d', product: 'all' });
  const [kpis, setKpis] = useState({});
  const [chartData, setChartData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [productStatsData, setProductStatsData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;
  
  // Detectar tema actual
  useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      setIsDarkMode(theme === 'dark');
    };
    
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    
    return () => observer.disconnect();
  }, []);
  
  // Cargar datos cuando cambian los filtros
  useEffect(() => {
    setKpis(fetchKPIs(filters));
    setChartData(fetchChartData(filters));
    setTopProducts(fetchTopProducts(filters));
    setProductStatsData(fetchProductStats(1, filters));
  }, [filters]);
  
  // Colores para gráficas según tema
  const COLORS = {
    primary: isDarkMode ? '#f4d03f' : '#3b82f6',
    secondary: isDarkMode ? '#60a5fa' : '#10b981',
    tertiary: isDarkMode ? '#34d399' : '#8b5cf6'
  };
  
  const textColor = isDarkMode ? '#ffffff' : '#666';
  const gridColor = isDarkMode ? '#374151' : '#e0e0e0';
  
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };
  
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<span key={i} className="star filled">★</span>);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<span key={i} className="star half">★</span>);
      } else {
        stars.push(<span key={i} className="star empty">★</span>);
      }
    }
    return <div className="stars-container">{stars}</div>;
  };
  
  // Paginación
  const totalPages = Math.ceil(productStatsData.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentProducts = productStatsData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  
  const handlePageChange = (page) => {
    setCurrentPage(page);
    // TODO: Cuando se conecte al backend, hacer fetch de la página específica
    // setProductStatsData(fetchProductStats(page, filters));
  };

  return (
    <div className="dashboard-stats-container">
      <h2 className="dashboard-stats-title">📊 Estadísticas del Dashboard</h2>
      
      {/* Filtros */}
      <div className="filters-container">
        <div className="filter-group">
          <label>Período:</label>
          <select value={filters.period} onChange={(e) => setFilters({...filters, period: e.target.value})}>
            <option value="7d">Últimos 7 días</option>
            <option value="30d">Últimos 30 días</option>
            <option value="90d">Últimos 90 días</option>
            <option value="1y">Último año</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Producto:</label>
          <select value={filters.product} onChange={(e) => setFilters({...filters, product: e.target.value})}>
            <option value="all">Todos los productos</option>
            <option value="1">iPhone 14 Pro</option>
            <option value="2">MacBook Air M2</option>
            <option value="3">AirPods Pro 2</option>
          </select>
        </div>
      </div>
      
      {/* KPIs Rediseñados */}
      <div className="kpis-container">
        <div className="kpi-card primary">
          <div className="kpi-icon">👁️</div>
          <div className="kpi-content">
            <div className="kpi-value">{kpis.totalClicks?.toLocaleString('es-CO') || '0'}</div>
            <div className="kpi-label">Total Clicks</div>
            <div className="kpi-sublabel">{filters.product === 'all' ? 'Todos' : 'Producto'}</div>
          </div>
        </div>
        
        <div className="kpi-card success">
          <div className="kpi-icon">📈</div>
          <div className="kpi-content">
            <div className="kpi-value">{kpis.averageDaily || '0'}</div>
            <div className="kpi-label">Promedio Diario</div>
            <div className="kpi-sublabel">Clicks/día</div>
          </div>
        </div>
        
        <div className="kpi-card warning">
          <div className="kpi-icon">🔥</div>
          <div className="kpi-content">
            <div className="kpi-value">+{kpis.growth || '0'}%</div>
            <div className="kpi-label">Crecimiento</div>
            <div className="kpi-sublabel">vs anterior</div>
          </div>
        </div>
      </div>
      
      {/* Grid Principal: 2 columnas */}
      <div className="stats-grid">
        {/* Columna Izquierda */}
        <div className="stats-column-left">
          {/* Gráfica Principal */}
          <div className="chart-card">
            <h3 className="chart-title">Rendimiento en el Tiempo</h3>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={chartData}>
                <defs>
                  <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.secondary} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={COLORS.secondary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" stroke={textColor} tick={{ fill: textColor, fontSize: 12 }} />
                <YAxis stroke={textColor} tick={{ fill: textColor, fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ 
                    background: isDarkMode ? '#2d2d2d' : '#fff',
                    border: `1px solid ${isDarkMode ? '#374151' : '#ddd'}`,
                    borderRadius: 8,
                    color: textColor
                  }}
                  formatter={(value, name) => {
                    if (name === 'ingresos') return [formatCurrency(value), 'Ingresos'];
                    return [value, name === 'ventas' ? 'Ventas' : 'Clicks'];
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="ingresos" fill="url(#colorIngresos)" stroke={COLORS.secondary} strokeWidth={2} />
                <Line type="monotone" dataKey="ventas" stroke={COLORS.primary} strokeWidth={3} dot={{ fill: COLORS.primary, r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          
          {/* Top Productos */}
          <div className="top-products-card">
            <h3 className="chart-title">Top 5 Productos</h3>
            <table className="top-products-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Clics</th>
                  <th>Calificación</th>
                  <th>Reseñas</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={index}>
                    <td>
                      {index === 0 && <span className="top-badge">TOP</span>}
                      {product.name}
                    </td>
                    <td className="text-center">{product.clicks}</td>
                    <td className="text-center">{product.rating} ⭐</td>
                    <td className="text-center">{product.reviews}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Columna Derecha: Estadísticas por Producto */}
        <div className="stats-column-right">
          <div className="products-stats-card">
            <h3 className="chart-title">Estadísticas por Producto</h3>
            <div className="table-container">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Ventas</th>
                    <th>Ingresos</th>
                    <th>Estrellas</th>
                    <th>Reseñas</th>
                  </tr>
                </thead>
                <tbody>
                  {currentProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="product-cell">
                          <img src={product.image} alt={product.name} className="product-image" />
                          <span className="product-name">{product.name}</span>
                        </div>
                      </td>
                      <td className="text-center">{product.sales}</td>
                      <td className="text-right">{formatCurrency(product.revenue)}</td>
                      <td className="text-center">{renderStars(product.rating)}</td>
                      <td className="text-center">{product.reviews}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Paginación */}
            {totalPages > 1 && (
              <div className="pagination-container">
                <button 
                  className="pagination-btn pagination-btn-prev" 
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  Anterior
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`pagination-btn${page === currentPage ? ' active' : ''}`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                ))}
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
        </div>
      </div>
    </div>
  );
};

export default DashboardStatsPage;
