// ...eliminado, ya que se importa abajo...

import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area, CartesianGrid } from 'recharts';
import "./DashboardStatsPage.css";

// Recibe las estadísticas por props desde SellerDashboard

const DashboardStatsPage = ({ stats, products }) => {
  const [isDarkMode, setIsDarkMode] = React.useState(false);
  
  // Detectar tema actual
  React.useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      setIsDarkMode(theme === 'dark');
    };
    
    checkTheme();
    
    // Observer para detectar cambios de tema
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    
    return () => observer.disconnect();
  }, []);
  
  // Colores con mejor contraste para modo oscuro
  const COLORS = isDarkMode 
    ? ['#f4d03f', '#60a5fa', '#34d399', '#fbbf24', '#a78bfa', '#fb923c']
    : ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#f97316'];
  
  // Colores de texto según el tema
  const textColor = isDarkMode ? '#ffffff' : '#666';
  const gridColor = isDarkMode ? '#374151' : '#e0e0e0';
  const tooltipBg = isDarkMode ? '#2d2d2d' : '#fff';
  const tooltipBorder = isDarkMode ? '#374151' : '#ddd';

  // Datos más realistas y profesionales
  const salesData = [
    { month: 'Ene', ventas: 45, ingresos: 67500 },
    { month: 'Feb', ventas: 52, ingresos: 78000 },
    { month: 'Mar', ventas: 48, ingresos: 72000 },
    { month: 'Abr', ventas: 61, ingresos: 91500 },
    { month: 'May', ventas: 58, ingresos: 87000 },
    { month: 'Jun', ventas: 73, ingresos: 109500 },
  ];

  const categoryData = [
    { name: 'Electrónicos', value: 45, ingresos: 89000 },
    { name: 'Ropa', value: 25, ingresos: 35000 },
    { name: 'Hogar', value: 20, ingresos: 28000 },
    { name: 'Deportes', value: 10, ingresos: 15000 },
  ];

  const customerData = [
    { name: 'Nuevos', value: 35 },
    { name: 'Recurrentes', value: 65 },
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="dashboard-stats-responsive-container">
      <h2 className="dashboard-stats-title">Dashboard de Ventas</h2>
      
      {/* KPIs Principales */}
      <div className="dashboard-stats-cards">
        <div className="dashboard-stats-card primary">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <span className="stat-label">Ventas Totales</span>
            <span className="stat-value">847</span>
            <span className="stat-change positive">+33.6%</span>
          </div>
        </div>
        <div className="dashboard-stats-card success">
          <div className="stat-icon">💵</div>
          <div className="stat-content">
            <span className="stat-label">Ingresos</span>
            <span className="stat-value">{formatCurrency(589500)}</span>
            <span className="stat-change positive">+40.5%</span>
          </div>
        </div>
        <div className="dashboard-stats-card info">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <span className="stat-label">Clientes</span>
            <span className="stat-value">1,247</span>
            <span className="stat-change positive">+23.7%</span>
          </div>
        </div>
        <div className="dashboard-stats-card warning">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <span className="stat-label">Conversión</span>
            <span className="stat-value">9.46%</span>
            <span className="stat-change positive">+7.9%</span>
          </div>
        </div>
      </div>

      {/* Gráficos Profesionales */}
      <div className="dashboard-stats-charts">
        {/* Ventas por Mes */}
        <div className="dashboard-stats-chart large">
          <h3 className="dashboard-chart-title">Ventas Mensuales</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" stroke={textColor} tick={{ fill: textColor, fontSize: 12 }} />
              <YAxis stroke={textColor} tick={{ fill: textColor, fontSize: 12 }} />
              <Tooltip 
                wrapperStyle={{ 
                  background: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`, 
                  borderRadius: 8,
                  boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                }} 
                labelStyle={{ color: textColor }} 
                itemStyle={{ color: COLORS[0] }}
                formatter={(value, name) => {
                  if (name === 'ingresos') return [formatCurrency(value), 'Ingresos'];
                  return [value, 'Ventas'];
                }}
                contentStyle={{ background: tooltipBg, borderColor: tooltipBorder }}
              />
              <Area type="monotone" dataKey="ventas" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Ventas por Categoría */}
        <div className="dashboard-stats-chart">
          <h3 className="dashboard-chart-title">Ventas por Categoría</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie 
                data={categoryData} 
                dataKey="value" 
                nameKey="name" 
                cx="50%" 
                cy="50%" 
                outerRadius={80} 
                innerRadius={40}
                label={({ name, value }) => `${name}: ${value}%`}
                labelLine={false}
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value, name) => [`${value}%`, name]}
                wrapperStyle={{ 
                  background: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`, 
                  borderRadius: 8 
                }}
                contentStyle={{ background: tooltipBg, borderColor: tooltipBorder, color: textColor }}
                labelStyle={{ color: textColor }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Tipos de Cliente */}
        <div className="dashboard-stats-chart">
          <h3 className="dashboard-chart-title">Tipos de Cliente</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie 
                data={customerData} 
                dataKey="value" 
                nameKey="name" 
                cx="50%" 
                cy="50%" 
                outerRadius={80}
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {customerData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#3b82f6'} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value, name) => [`${value}%`, name]}
                wrapperStyle={{ 
                  background: tooltipBg, 
                  border: `1px solid ${tooltipBorder}`, 
                  borderRadius: 8 
                }}
                contentStyle={{ background: tooltipBg, borderColor: tooltipBorder, color: textColor }}
                labelStyle={{ color: textColor }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default DashboardStatsPage;
