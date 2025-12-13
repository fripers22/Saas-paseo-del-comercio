'use client';

import { useState, useEffect } from 'react';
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
import { ChevronDown, TrendingUp, TrendingDown, Eye, Users, Clock, RefreshCw, Sparkles, User } from 'lucide-react';
import { dashboardMetrics } from '../../data/dashboardData';

const DashboardStats = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('lastyear');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Evitar problemas de hidratación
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
      '👤': <User size={24} />
    };
    return iconMap[iconStr] || <TrendingUp size={24} />;
  };

  const handleTimeRangeChange = (value) => {
    setIsLoading(true);
    setSelectedTimeRange(value);
    // Simular carga de datos
    setTimeout(() => setIsLoading(false), 500);
  };

  const handleProductChange = (value) => {
    setIsLoading(true);
    setSelectedProduct(value);
    // Simular carga de datos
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
        <h2 className="metrics-title">Estadísticas del último año</h2>
        <div className="metrics-grid">
          {mainStats.map((stat) => (
            <div key={stat.id} className="metric-card">
              <div className="metric-header">
                <div className="metric-icon">
                  {getStatIcon(stat.icon)}
                </div>
                <div className={`metric-change ${stat.change > 0 ? 'positive' : 'negative'}`}>
                  {stat.change > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  {Math.abs(stat.change)}%
                </div>
              </div>
              <div className="metric-value">{stat.value.toLocaleString()}</div>
              <div className="metric-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Gráficas principales */}
      <div className="charts-container">
        <div className="chart-section large">
          <div className="chart-header">
            <h3>Últimos 12 meses</h3>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-color area"></span>
                Visitas
              </span>
            </div>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData.last12Months} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--dashboard-medium-gray)" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="var(--dashboard-medium-gray)" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--mode-border)" />
                <XAxis 
                  dataKey="month" 
                  stroke="var(--mode-text-secondary)"
                  fontSize={12}
                />
                <YAxis 
                  stroke="var(--mode-text-secondary)"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'var(--mode-bg-primary)',
                    border: '1px solid var(--mode-border)',
                    borderRadius: 'var(--dashboard-radius-md)',
                    boxShadow: 'var(--dashboard-shadow-lg)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--dashboard-medium-gray)"
                  strokeWidth={3}
                  fill="url(#areaGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-section small">
          <div className="chart-header">
            <h3>Dispositivos utilizados</h3>
          </div>
          <div className="chart-wrapper">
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
                  contentStyle={{
                    backgroundColor: 'var(--mode-bg-primary)',
                    border: '1px solid var(--mode-border)',
                    borderRadius: 'var(--dashboard-radius-md)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-legend">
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
          <div className="loading-spinner"></div>
        </div>
      )}
    </div>
  );
};

export default DashboardStats;
