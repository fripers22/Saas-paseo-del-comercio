import React, { useState } from "react";
import { useNavigate } from "../../../lib/navigation";
// CSS importado en _app.jsx

const SidebarDashboard = ({ onLogout, profileImageComponent }) => {
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState("SHEIN Dashboard");
  const [storeTagline, setStoreTagline] = useState("Moda que inspira • Plaza Moda - Nivel 2, Local 201");

  return (
    <aside className="sidebar-dashboard">
      {/* 👤 PERFIL DE USUARIO Y TIENDA */}
      <div className="sidebar-profile">
        <div className="profile-image-container">
          {profileImageComponent}
        </div>
        
        <div className="store-info">
          <h2 
            className="store-name" 
            contentEditable 
            suppressContentEditableWarning={true}
            onBlur={(e) => setStoreName(e.target.textContent)}
            dangerouslySetInnerHTML={{ __html: storeName }}
          />
          <p 
            className="store-tagline" 
            contentEditable 
            suppressContentEditableWarning={true}
            onBlur={(e) => setStoreTagline(e.target.textContent)}
            dangerouslySetInnerHTML={{ __html: storeTagline }}
          />
          <div className="store-rating">
            <span className="rating-stars">⭐⭐⭐⭐⭐</span>
            <span className="rating-text">4.8/5</span>
          </div>
        </div>
      </div>

      {/* 📊 NAVEGACIÓN PRINCIPAL */}
      <div className="sidebar-section sidebar-section--cuenta">
        <h3 className="sidebar-title">Cuenta</h3>
        <ul className="sidebar-list">
          <li className="sidebar-item sidebar-item--active" onClick={() => navigate('')}>
            🏘️ Dashboard
          </li>
          <li className="sidebar-item" onClick={() => navigate('suscripcion')}>
            💎 Suscripción
          </li>
          <li className="sidebar-item" onClick={() => navigate('estadisticas')}>
            📊 Estadísticas
          </li>
        </ul>
      </div>

      {/* 🌐 REDES SOCIALES */}
      <div className="sidebar-section sidebar-section--social">
        <h3 className="sidebar-title">🌟 Síguenos</h3>
        <div className="social-links">
          <a href="https://wa.me/573001234567" target="_blank" rel="noopener noreferrer" className="social-link whatsapp">
            <span className="social-icon">📱</span>
            WhatsApp
          </a>
          <a href="https://instagram.com/shein_colombia" target="_blank" rel="noopener noreferrer" className="social-link instagram">
            <span className="social-icon">📸</span>
            Instagram
          </a>
          <a href="https://facebook.com/SheinColombia" target="_blank" rel="noopener noreferrer" className="social-link facebook">
            <span className="social-icon">📘</span>
            Facebook
          </a>
        </div>
      </div>

      {/* 🚪 LOGOUT */}
      <button className="sidebar-logout" onClick={onLogout}>
        <span className="logout-icon">🚪</span>
        Cerrar sesión
      </button>
    </aside>
  );
};

export default SidebarDashboard;
