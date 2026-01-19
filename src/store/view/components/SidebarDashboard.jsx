import React, { useState, useEffect } from "react";
import { useNavigate } from "../../../lib/navigation";

const SidebarDashboard = ({ 
  onLogout, 
  profileImageComponent, 
  activeSection, 
  onSectionChange,
  isMobileOpen = false,
  onMobileClose 
}) => {
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState("Tienda de Ejemplo");
  const [storeTagline, setStoreTagline] = useState("Tecnología • Plaza Tecnología");
  const [isMobile, setIsMobile] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Detectar tema oscuro
  useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      setIsDarkMode(theme === 'dark');
    };
    
    checkTheme();
    
    // Observar cambios en el atributo data-theme
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    
    return () => observer.disconnect();
  }, []);

  // Detectar dispositivo móvil
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 1024);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Cerrar sidebar móvil al hacer clic en backdrop o escape
  useEffect(() => {
    if (isMobileOpen && isMobile) {
      const handleEscape = (e) => {
        if (e.key === 'Escape' && onMobileClose) {
          onMobileClose();
        }
      };
      
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isMobileOpen, isMobile, onMobileClose]);

  // Secciones del dashboard
  const sections = [
    { id: 'productos', name: 'Productos', icon: '📦', description: 'Gestionar productos' },
    { id: 'estadisticas', name: 'Estadísticas', icon: '📊', description: 'Ver rendimiento' },
    { id: 'suscripcion', name: 'Suscripción', icon: '💳', description: 'Plan actual' },
    { id: 'organizacion', name: 'Organización', icon: '🏢', description: 'Gestionar equipo' }
  ];

  const handleSectionChange = (sectionId) => {
    if (onSectionChange) {
      onSectionChange(sectionId);
    }
    // Cerrar sidebar móvil después de seleccionar
    if (isMobile && onMobileClose) {
      onMobileClose();
    }
  };

  // Componente del sidebar
  const SidebarContent = () => (
    <aside
      className={`sidebar-dashboard ${
        isMobile ? (isMobileOpen ? 'open' : '') : ''
      }`}
      style={{
        // Estilos dinámicos para móvil
        ...(isMobile && {
          position: 'fixed',
          top: '80px', // Debajo del header
          left: '0',
          width: '280px',
          height: 'calc(100vh - 80px)',
          zIndex: 2000,
          background: isDarkMode 
            ? '#1a1a1a' 
            : 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
          transform: isMobileOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease'
        })
      }}
    >
      {/* 👤 PERFIL DE USUARIO Y TIENDA */}
      <div className="sidebar-profile">
        {profileImageComponent}
        <div className="store-info">
          <h2 
            className="store-name" 
            onDoubleClick={(e) => {
              e.target.contentEditable = true;
              e.target.focus();
            }}
            onBlur={(e) => {
              e.target.contentEditable = false;
              setStoreName(e.target.textContent);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.target.blur();
              }
            }}
            style={{ cursor: 'text' }}
          >
            {storeName}
          </h2>
          <p 
            className="store-tagline"
            onDoubleClick={(e) => {
              e.target.contentEditable = true;
              e.target.focus();
            }}
            onBlur={(e) => {
              e.target.contentEditable = false;
              setStoreTagline(e.target.textContent);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.target.blur();
              }
            }}
            style={{ cursor: 'text' }}
          >
            {storeTagline}
          </p>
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

      {/* Navegación de secciones */}
      <div className="sidebar-section sidebar-section--dashboard">
        <h3 className="sidebar-title">Navegación panel de control</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {sections.map(section => (
            <button
              key={section.id}
              onClick={() => handleSectionChange(section.id)}
              style={{
                padding: '12px 16px',
                border: 'none',
                borderRadius: '8px',
                background: activeSection === section.id 
                  ? 'linear-gradient(135deg, #d4af37 0%, #f59e0b 100%)'
                  : isDarkMode ? '#2d2d2d' : '#f8f9fa',
                color: activeSection === section.id 
                  ? 'white' 
                  : isDarkMode ? '#e5e7eb' : '#374151',
                fontSize: '14px',
                fontWeight: activeSection === section.id ? '600' : '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textAlign: 'left',
                width: '100%'
              }}
              onMouseEnter={e => {
                if (activeSection !== section.id) {
                  e.target.style.background = isDarkMode ? '#374151' : '#e5e7eb';
                }
              }}
              onMouseLeave={e => {
                if (activeSection !== section.id) {
                  e.target.style.background = isDarkMode ? '#2d2d2d' : '#f8f9fa';
                }
              }}
            >
              <span style={{ fontSize: '16px' }}>{section.icon}</span>
              <div>
                <div style={{ fontWeight: '600' }}>{section.name}</div>
                <div style={{ 
                  fontSize: '12px', 
                  opacity: 0.8,
                  color: activeSection === section.id 
                    ? 'rgba(255,255,255,0.8)' 
                    : isDarkMode ? '#9ca3af' : '#6b7280'
                }}>
                  {section.description}
                </div>
              </div>
              {activeSection === section.id && (
                <span style={{ marginLeft: 'auto', fontSize: '12px' }}>✓</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Sección social */}
      <div className="sidebar-section sidebar-section--social">
        <h3 className="sidebar-title">Contactanos</h3>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <a href="#" className="social-link" title="WhatsApp">
            <img src="/assets/redes_sociales/whatsapp.png" alt="WhatsApp" style={{ width: '20px', height: '20px' }} />
          </a>
          <a href="#" className="social-link" title="Instagram">
            <img src="/assets/redes_sociales/instagram.png" alt="Instagram" style={{ width: '20px', height: '20px' }} />
          </a>
          <a href="#" className="social-link" title="Facebook">
            <img src="/assets/redes_sociales/facebook.png" alt="Facebook" style={{ width: '20px', height: '20px' }} />
          </a>
        </div>
      </div>

      {/* Botón de cerrar sesión */}
      <button className="sidebar-logout" onClick={onLogout}>
        <span className="logout-icon">🚪</span>
        Cerrar sesión
      </button>
    </aside>
  );

  return <SidebarContent />;
};

export default SidebarDashboard;