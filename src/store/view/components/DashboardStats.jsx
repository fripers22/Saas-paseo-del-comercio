import React from "react";
import "./DashboardStats.css";

// 📈 MINI GRÁFICO CIRCULAR DE PROGRESO
const CircularProgress = ({ percentage, size = 60, strokeWidth = 4 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="circular-progress" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="circular-svg">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(212, 175, 55, 0.2)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--shein-primary)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="progress-circle"
        />
      </svg>
      <div className="progress-text">{percentage}%</div>
    </div>
  );
};

// 📊 MINI GRÁFICO DE BARRAS
const MiniBarChart = ({ data, height = 40 }) => {
  const maxValue = Math.max(...data);
  
  return (
    <div className="mini-bar-chart" style={{ height }}>
      {data.map((value, index) => (
        <div
          key={index}
          className="bar"
          style={{
            height: `${(value / maxValue) * 100}%`,
            animationDelay: `${index * 0.1}s`
          }}
        />
      ))}
    </div>
  );
};

// 📈 MINI GRÁFICO DE LÍNEA TENDENCIA
const TrendLine = ({ trend }) => {
  const points = trend.map((value, index) => `${index * 20},${50 - value}`).join(' ');
  
  return (
    <div className="trend-line">
      <svg width="100" height="30" viewBox="0 0 100 30">
        <polyline
          points={points}
          fill="none"
          stroke="var(--shein-primary)"
          strokeWidth="2"
          className="trend-path"
        />
        {trend.map((value, index) => (
          <circle
            key={index}
            cx={index * 20}
            cy={50 - value}
            r="2"
            fill="var(--shein-primary)"
            className="trend-point"
          />
        ))}
      </svg>
    </div>
  );
};

const DashboardStats = ({ stats }) => {
  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  // Datos simulados para gráficos
  const salesTrend = [30, 45, 35, 50, 40, 55]; // Últimos 6 días
  const viewsData = [120, 150, 180, 200, 170, 190, 220]; // Última semana
  const salesProgress = Math.min(((stats?.salesGrowth || 12) / 25) * 100, 100); // Progreso hacia objetivo

  return (
    <section className="dashboard-stats">
      {/* 💰 VENTAS TOTALES CON GRÁFICO CIRCULAR */}
      <div className="dashboard-stat-card sales">
        <div className="stat-icon">💰</div>
        <div className="stat-content">
          <span className="stat-label">Ventas Totales</span>
          <span className="stat-value">{formatCurrency(stats?.totalRevenue)}</span>
          <span className="stat-change positive">+{stats?.salesGrowth || 12}% vs mes anterior</span>
        </div>
        <div className="stat-visual">
          <CircularProgress percentage={salesProgress} />
        </div>
      </div>

      {/* 👀 VISTAS TOTALES CON GRÁFICO DE BARRAS */}
      <div className="dashboard-stat-card views">
        <div className="stat-icon">👀</div>
        <div className="stat-content">
          <span className="stat-label">Vistas Totales</span>
          <span className="stat-value">{formatNumber(stats?.totalViews)}</span>
          <span className="stat-change positive">+{stats?.viewsGrowth || 8}% esta semana</span>
        </div>
        <div className="stat-visual">
          <MiniBarChart data={viewsData} />
          <span className="chart-label">Últimos 7 días</span>
        </div>
      </div>

      {/* 🛍️ PRODUCTOS VENDIDOS CON TENDENCIA */}
      <div className="dashboard-stat-card products">
        <div className="stat-icon">🛍️</div>
        <div className="stat-content">
          <span className="stat-label">Productos Vendidos</span>
          <span className="stat-value">{formatNumber(stats?.totalSales)}</span>
          <span className="stat-change positive">+{stats?.productsSold || 15} hoy</span>
        </div>
        <div className="stat-visual">
          <TrendLine trend={salesTrend} />
          <span className="chart-label">Tendencia 6d</span>
        </div>
      </div>

      {/* ⭐ PRODUCTO DESTACADO CON RATING VISUAL */}
      <div className="dashboard-stat-card featured">
        <div className="stat-icon">⭐</div>
        <div className="stat-content">
          <span className="stat-label">Producto Más Popular</span>
          <span className="stat-value featured-product">{stats?.topProduct || 'Jeans Skinny'}</span>
          <span className="stat-change neutral">{stats?.topProductClicks || 456} clicks este mes</span>
        </div>
        <div className="stat-visual">
          <div className="rating-visual">
            <div className="stars">
              {[1,2,3,4,5].map(star => (
                <span 
                  key={star} 
                  className={`star ${star <= (Number(stats?.averageRating) || 4.5) ? 'filled' : ''}`}
                >
                  ⭐
                </span>
              ))}
            </div>
            <span className="rating-text">{(Number(stats?.averageRating) || 4.5).toFixed(1)}/5</span>
          </div>
        </div>
      </div>

      {/* 📈 RENDIMIENTO GENERAL */}
      <div className="dashboard-stat-card performance">
        <div className="stat-icon">📈</div>
        <div className="stat-content">
          <span className="stat-label">Rendimiento General</span>
          <span className="stat-value">Excelente</span>
          <span className="stat-change positive">Todas las métricas en verde</span>
        </div>
        <div className="stat-visual">
          <div className="performance-indicators">
            <div className="indicator excellent">
              <div className="indicator-dot"></div>
              <span>Ventas</span>
            </div>
            <div className="indicator good">
              <div className="indicator-dot"></div>
              <span>Tráfico</span>
            </div>
            <div className="indicator excellent">
              <div className="indicator-dot"></div>
              <span>Conversión</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardStats;
