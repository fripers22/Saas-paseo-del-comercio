import React, { useState, useEffect } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell 
} from 'recharts';
import { 
  ChevronDown, 
  TrendingUp, 
  TrendingDown, 
  Eye, 
  Users, 
  Clock, 
  RefreshCw, 
  Sparkles, 
  User,
  DollarSign,
  ShoppingCart
} from 'lucide-react';
import { dashboardMetrics } from '../../data/dashboardData';

const DashboardStats = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('lastyear');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { mainStats, chartData, filters } = dashboardMetrics;

  const getStatIcon = (iconStr) => {
    const iconMap = {
      '👁️': <Eye size={24} />,
      '📊': <TrendingUp size={24} />,
      '⏱️': <Clock size={24} />,
      '🔄': <RefreshCw size={24} />,
      '✨': <Sparkles size={24} />,
      '👤': <User size={24} />,
      '💰': <DollarSign size={24} />,
      '💵': <DollarSign size={24} />,
      '👥': <Users size={24} />,
      '📈': <TrendingUp size={24} />,
      '🛒': <ShoppingCart size={24} />,
      '📦': <ShoppingCart size={24} />,
      '⭐': <Sparkles size={24} />
    };
    return iconMap[iconStr] || <TrendingUp size={24} />;
  };

  const formatValue = (value, format) => {
    if (!value && value !== 0) return '0';
    
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('es-CO', {
          style: 'currency',
          currency: 'COP',
          minimumFractionDigits: 0
        }).format(value);
      case 'percentage':
        return `${value}%`;
      case 'rating':
        return `${value}/5.0`;
      case 'number':
      default:
        return new Intl.NumberFormat('es-CO').format(value);
    }
  };

  const handleTimeRangeChange = (value) => {
    setIsLoading(true);
    setSelectedTimeRange(value);
    setTimeout(() => setIsLoading(false), 500);
  };

  const handleProductChange = (value) => {
    setIsLoading(true);
    setSelectedProduct(value);
    setTimeout(() => setIsLoading(false), 500);
  };

  if (!mounted) {
    return (
      <div className="dashboard-stats-container">
        <div className="stats-skeleton">Cargando estadísticas...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-stats-container">
      {/* Filtros */}
      <div className="stats-filters">
        <div className="filter-group">
          <label htmlFor="time-range">Mostrando:</label>
          <div className="select-wrapper">
            <select
              id="time-range"
              value={selectedTimeRange}
              onChange={(e) => handleTimeRangeChange(e.target.value)}
              className="filter-select"
            >
              {filters.timeRanges.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
            <ChevronDown className="select-icon" size={16} />
          </div>
        </div>

        <div className="filter-group">
          <label htmlFor="product-filter">Producto:</label>
          <div className="select-wrapper">
            <select
              id="product-filter"
              value={selectedProduct}
              onChange={(e) => handleProductChange(e.target.value)}
              className="filter-select"
            >
              {filters.products.map((product) => (
                <option key={product.value} value={product.value}>
                  {product.label}
                </option>
              ))}
            </select>
            <ChevronDown className="select-icon" size={16} />
          </div>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="main-metrics">
        <h2 className="metrics-title">Estadísticas Generales</h2>
        <div className="metrics-grid">
          {mainStats.map((stat) => (
            <div key={stat.id} className="metric-card">
              <div className="metric-header">
                <div className="metric-icon">
                  {getStatIcon(stat.icon)}
                </div>
                <div className={`metric-change ${stat.change > 0 ? 'positive' : 'negative'}`}>
                  {stat.change > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  <span>{Math.abs(stat.change).toFixed(1)}%</span>
                </div>
              </div>
              <div className="metric-content">
                <h3 className="metric-label">{stat.label}</h3>
                <p className="metric-value">{formatValue(stat.value, stat.format)}</p>
                <p className="metric-previous">
                  vs. {formatValue(stat.previousValue, stat.format)} anterior
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Gráficos */}
      <div className="charts-section">
        <div className="chart-container">
          <h3>Ventas por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData.salesByMonth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'sales') return [value, 'Ventas'];
                  if (name === 'revenue') return [formatValue(value, 'currency'), 'Ingresos'];
                  return [value, name];
                }}
              />
              <Area 
                type="monotone" 
                dataKey="sales" 
                stroke="#3b82f6" 
                fill="#3b82f6" 
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Dispositivos Utilizados</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData.deviceUsage}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.deviceUsage.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [`${value}%`, 'Porcentaje']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="device-legend">
            {chartData.deviceUsage.map((entry, index) => (
              <div key={index} className="legend-item">
                <span 
                  className="legend-color" 
                  style={{ backgroundColor: entry.color }}
                ></span>
                <span className="legend-text">{entry.name}</span>
                <span className="legend-value">{entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Estadísticas en tiempo real */}
      <div className="realtime-stats">
        <div className="realtime-header">
          <h3>Estadísticas en tiempo real</h3>
          <div className="realtime-indicator">
            <span className="status-dot"></span>
            En vivo
          </div>
        </div>
        <div className="realtime-metrics">
          <div className="realtime-metric">
            <span className="realtime-label">Usuarios activos ahora</span>
            <span className="realtime-value">24</span>
          </div>
          <div className="realtime-metric">
            <span className="realtime-label">Páginas vistas (última hora)</span>
            <span className="realtime-value">156</span>
          </div>
          <div className="realtime-metric">
            <span className="realtime-label">Tasa de rebote</span>
            <span className="realtime-value">32%</span>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <RefreshCw className="spin" size={24} />
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardStats;
