import React, { useState } from "react";
import { useNavigate } from "../../../lib/navigation";


const SidebarDashboard = ({ onLogout, profileImageComponent, activeSection, onSectionChange }) => {
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState("Tienda de Ejemplo");
  const [storeTagline, setStoreTagline] = useState("Tecnología • Plaza Tecnología");
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Soporte para swipe en móvil
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchCurrentX, setTouchCurrentX] = useState(null);
  const [isSwiping, setIsSwiping] = useState(false);



  // Handlers para swipe drawer - Solo para el borde izquierdo
  const handleTouchStart = (e) => {
    if (!isMobile) return;
    const touch = e.touches[0];
    const startX = touch.clientX;
    const startY = touch.clientY;
    
    // Solo activar swipe si:
    // 1. Está cerca del borde izquierdo (para abrir)
    // 2. O el drawer está abierto (para cerrar)
    if ((!drawerOpen && startX > 50) || (drawerOpen && startX > 280)) return;
    
    setTouchStartX(startX);
    setTouchCurrentX(startX);
    setIsSwiping(true);
    
    // Prevenir scroll solo si es un swipe válido
    e.preventDefault();
  };
  
  const handleTouchMove = (e) => {
    if (!isSwiping) return;
    
    const touch = e.touches[0];
    const currentX = touch.clientX;
    const deltaX = Math.abs(currentX - touchStartX);
    
    // Si el movimiento es más vertical que horizontal, cancelar swipe
    const deltaY = Math.abs(touch.clientY - (touchStartX || 0));
    if (deltaY > deltaX && deltaY > 30) {
      setIsSwiping(false);
      return;
    }
    
    setTouchCurrentX(currentX);
    
    // Solo prevenir scroll si es claramente un swipe horizontal
    if (deltaX > 10) {
      e.preventDefault();
    }
  };
  
  const handleTouchEnd = (e) => {
    if (!isSwiping) return;
    
    const deltaX = touchCurrentX - touchStartX;
    const threshold = 60;
    
    if (drawerOpen) {
      // Si el usuario arrastra hacia la izquierda, cerrar
      if (deltaX < -threshold) {
        setDrawerOpen(false);
      }
    } else {
      // Si el usuario arrastra hacia la derecha desde el borde, abrir
      if (deltaX > threshold && touchStartX < 50) {
        setDrawerOpen(true);
      }
    }
    
    setIsSwiping(false);
    setTouchStartX(null);
    setTouchCurrentX(null);
  };

  const sections = [
    { id: 'productos', label: 'Productos', icon: '📦' },
    { id: 'estadisticas', label: 'Estadísticas', icon: '📊' },
    { id: 'suscripcion', label: 'Suscripción', icon: '💳' }
  ];

  // Detectar si es móvil/tablet de forma más eficiente
  const [isMobile, setIsMobile] = useState(false);
  
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.matchMedia('(max-width: 900px)').matches);
    };
    
    checkMobile();
    const mediaQuery = window.matchMedia('(max-width: 900px)');
    mediaQuery.addListener(checkMobile);
    
    return () => mediaQuery.removeListener(checkMobile);
  }, []);

  // Botón hamburguesa solo en móvil/tablet
  const HamburgerBtn = () => (
    <button className="dashboard-hamburger-btn" onClick={() => setDrawerOpen(true)} aria-label="Abrir menú">
      <span className="dashboard-hamburger-icon">☰</span>
    </button>
  );

  // Backdrop para cerrar el drawer
  const Backdrop = () => (
    <div className="sidebar-dashboard__backdrop" onClick={() => setDrawerOpen(false)} />
  );

  // Sidebar contenido versión anterior (sin botón cerrar profesional) + soporte swipe
  const SidebarContent = () => {
    return (
      <aside
        className={`sidebar-dashboard${drawerOpen ? ' open' : ''}`}
        style={
          isSwiping && drawerOpen && touchCurrentX !== null && touchStartX !== null
            ? {
                transform: `translateX(${Math.min(0, touchCurrentX - touchStartX)}px)`
              }
            : undefined
        }
      >
        {/* 👤 PERFIL DE USUARIO Y TIENDA */}
        <div className="sidebar-profile">
          <div className="profile-image-container">
            {profileImageComponent}
          </div>
          <div className="store-info">
            <h2 
              className="store-name" 
              onDoubleClick={(e) => {
                e.target.contentEditable = true;
                e.target.focus();
              }}
              onBlur={(e) => {
                setStoreName(e.target.textContent);
                e.target.contentEditable = false;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.target.blur();
                }
              }}
              suppressContentEditableWarning={true}
              title="Doble clic para editar"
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
                setStoreTagline(e.target.textContent);
                e.target.contentEditable = false;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.target.blur();
                }
              }}
              suppressContentEditableWarning={true}
              title="Doble clic para editar"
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
          <h3 className="sidebar-title">Navegación</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sections.map(section => (
              <button
                key={section.id}
                onClick={() => { onSectionChange && onSectionChange(section.id); setDrawerOpen(false); }}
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
        {/* Redes sociales */}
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
        {/* Logout */}
        <button className="sidebar-logout" onClick={onLogout}>
          <span className="logout-icon">🚪</span>
          Cerrar sesión
        </button>
      </aside>
    );
  };

  // Render principal
  return (
    <>
      {/* Área para swipe desde el borde izquierdo en móvil/tablet */}
      {isMobile && !drawerOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: 20,
            height: '100vh',
            zIndex: 2050,
            background: 'transparent',
            touchAction: 'pan-y',
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
      )}
      
      {/* Área para cerrar drawer con swipe */}
      {isMobile && drawerOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 1999,
            background: 'transparent',
            touchAction: 'none',
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
      )}
      {/* Botón hamburguesa solo en móvil/tablet */}
      {isMobile && !drawerOpen && <HamburgerBtn />}
      {/* Backdrop solo si el drawer está abierto */}
      {isMobile && drawerOpen && <Backdrop />}
      {/* Sidebar siempre visible en desktop, drawer en móvil/tablet */}
      {(!isMobile || drawerOpen) && <SidebarContent />}
    </>
  );
};

export default SidebarDashboard;
