import React from "react";
import { useNavigate } from "react-router-dom";
import "./SidebarDashboard.css";



const SidebarDashboard = ({ onLogout, profileImageComponent }) => {
  const navigate = useNavigate();
  return (
    <aside className="sidebar-dashboard">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
        {profileImageComponent}
      </div>
      <div className="sidebar-section sidebar-section--cuenta">
        <h3 className="sidebar-title">Cuenta</h3>
        <ul className="sidebar-list">
          <li className="sidebar-item" onClick={() => navigate('')}>🏘️ Dashboard</li>
          <li className="sidebar-item">Suscripción</li>
          <li className="sidebar-item" onClick={() => navigate('estadisticas')}>Estadísticas</li>
        </ul>
      </div>
      <div className="sidebar-section sidebar-section--menu">
        <h3 className="sidebar-title">Menú</h3>
        <ul className="sidebar-list">
          <li className="sidebar-item" onClick={() => navigate('categorias')}>Categorías</li>
          <li className="sidebar-item" onClick={() => navigate('productos')}>Productos</li>
          <li className="sidebar-item" onClick={() => navigate('enlaces')}>Enlaces</li>
        </ul>
      </div>
      <button className="sidebar-logout" onClick={onLogout}>Cerrar sesión</button>
    </aside>
  );
};

export default SidebarDashboard;
