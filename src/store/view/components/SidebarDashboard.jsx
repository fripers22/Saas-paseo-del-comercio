import React, { useState } from "react";
import { useNavigate } from "../../../lib/navigation";
// CSS importado en _app.jsx

const SidebarDashboard = ({ onLogout, profileImageComponent, activeSection, onSectionChange }) => {
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState("Tienda de Ejemplo");
  const [storeTagline, setStoreTagline] = useState("Tecnología • Plaza Tecnología - Nivel 2, Local 201");

  const sections = [
    { id: 'productos', label: 'Productos', icon: '📦' },
    { id: 'estadisticas', label: 'Estadísticas', icon: '📊' },
    { id: 'suscripcion', label: 'Suscripción', icon: '💳' }
  ];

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

      {/* Botón Mi tienda */}
      <div style={{ padding: '16px', display: 'flex', justifyContent: 'center' }}>
        <a
          href="http://localhost:3000/store/1?category=technology"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            width: '100%',
            padding: '12px 16px',
            border: 'none',
            borderRadius: '8px',
            background: '#fbbf24',
            color: '#1f2937',
            fontWeight: '700',
            fontSize: '15px',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            justifyContent: 'center',
            transition: 'all 0.2s',
            marginBottom: '8px'
          }}
          onMouseEnter={e => e.target.style.background = '#f59e42'}
          onMouseLeave={e => e.target.style.background = '#fbbf24'}
        >
          <span style={{ fontSize: '18px' }}>🏬</span> Mi tienda
        </a>
      </div>
      {/* � NAVEGACIÓN DE SECCIONES DASHBOARD */}
      <div className="sidebar-section sidebar-section--dashboard">
        <h3 className="sidebar-title">Navegación</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {sections.map(section => (
            <button
              key={section.id}
              onClick={() => onSectionChange && onSectionChange(section.id)}
              style={{
                padding: '12px 16px',
                border: 'none',
                borderRadius: '8px',
                background: activeSection === section.id ? '#3b82f6' : 'rgba(255,255,255,0.1)',
                color: 'black',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.2s ease',
                width: '100%',
                textAlign: 'left'
              }}
              onMouseEnter={(e) => {
                if (activeSection !== section.id) {
                  e.target.style.background = 'rgba(255,255,255,0.2)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeSection !== section.id) {
                  e.target.style.background = 'rgba(255,255,255,0.1)';
                }
              }}
            >
              <span style={{ fontSize: '16px' }}>{section.icon}</span>
              {section.label}
            </button>
          ))}
        </div>
      </div>

      {/* �📊 NAVEGACIÓN PRINCIPAL */}
     

      {/* 🌐 REDES SOCIALES */}
      <div className="sidebar-section sidebar-section--social">
        <h3 className="sidebar-title">🌟 Síguenos</h3>
        <div className="social-links">
          <a href="https://wa.me/573057806877" target="_blank" rel="noopener noreferrer" className="social-link whatsapp">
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
