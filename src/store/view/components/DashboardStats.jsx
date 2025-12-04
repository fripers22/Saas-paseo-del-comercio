import React from "react";
import "./DashboardStats.css";

const DashboardStats = ({ stats }) => {
  return (
    <section className="dashboard-stats">
      <div className="dashboard-stat-card">
        <span className="dashboard-stat-label">Usuarios que visualizaron productos</span>
        <span className="dashboard-stat-value">{stats?.productViewers ?? 0}</span>
      </div>
      <div className="dashboard-stat-card">
        <span className="dashboard-stat-label">Vistas totales</span>
        <span className="dashboard-stat-value">{stats?.totalViews ?? 0}</span>
      </div>
      <div className="dashboard-stat-card">
        <span className="dashboard-stat-label">Producto más buscado</span>
        <span className="dashboard-stat-value">{stats?.mostViewedProduct ?? "-"}</span>
      </div>
    </section>
  );
};

export default DashboardStats;
