import React, { useState, useEffect } from "react";
import { useNavigate } from "../../../lib/navigation";
import { useTheme } from '../../../shared/context/ThemeContext';
import { NotificationBell } from '../../../shared/components/Notifications';
import { UserButton, useUser } from "@clerk/nextjs";
import { safeLogout } from '../../../shared/utils/clerk-error-handler';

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
  const { theme, toggleTheme, isDark } = useTheme();
  const { isSignedIn, user } = useUser();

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

  // Secciones del dashboard con iconos SVG
  const getIcon = (iconType) => {
    const iconStyle = { width: '18px', height: '18px', flexShrink: 0 };
    
    switch(iconType) {
      case 'productos':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
      case 'estadisticas':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
      case 'suscripcion':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>;
      case 'organizacion':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
      case 'informacion':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
      default:
        return null;
    }
  };

  const sections = [
    { id: 'productos', name: 'Productos', description: 'Gestionar productos' },
    { id: 'estadisticas', name: 'Estadísticas', description: 'Ver rendimiento' },
    { id: 'suscripcion', name: 'Suscripción', description: 'Plan actual' },
    { id: 'organizacion', name: 'Organización', description: 'Gestionar equipo' },
    { id: 'informacion', name: 'Información (Tienda)', description: 'Datos de la tienda' }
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
          top: '0', // Desde arriba
          left: '0',
          width: '280px',
          height: '100vh',
          zIndex: 2000,
          background: isDarkMode 
            ? '#1a1a1a' 
            : '#ffffff',
          transform: isMobileOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        })
      }}
    >
      {/* Título del Panel de Control */}
      <div style={{
        padding: '20px 16px 16px 16px',
        display: 'flex',
        justifyContent: 'center'
      }}>
        <h1 style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '20px',
          fontWeight: '700',
          color: isDarkMode ? '#f9fafb' : '#1f2937',
          margin: 0
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          Panel de control
        </h1>
      </div>

      {/* Foto de perfil del usuario */}
      {isSignedIn && (
        <div style={{
          padding: '16px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          position: 'relative'
        }}>
           <UserButton
            afterSignOutUrl="/"
            appearance={{
              baseTheme: isDark ? "dark" : "light",
              elements: {
                avatarBox: {
                  width: "50px",
                  height: "50px",
                  borderRadius: "9999px",
                  border: "2px solid #d4af37",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  boxShadow: "0 0 15px rgba(212, 175, 55, 0.3)",
                },
                userButtonPopoverCard: {
                  width: "240px",
                  minWidth: "240px",
                  maxWidth: "240px",
                  left: "60px",
                  zIndex: 9999,
                },
                userButtonPopoverFooter: {
                  display: "none",
                },
                userButtonPopoverContent: {
                  backgroundColor: isDark ? "#1a1a1a" : "#ffffff",
                  borderColor: "#d4af37",
                  padding: "12px",
                },
                userButtonPopoverActionButton: {
                  padding: "10px 12px",
                  fontSize: "14px",
                },
                userButtonPopoverActionButtonText: {
                  fontSize: "14px",
                },
                userButtonPopoverActionButtonIcon: {
                  width: "16px",
                  height: "16px",
                },
                userMenuAction: {
                  color: "#d4af37",
                  padding: "10px 12px",
                },
                userPreview: {
                  padding: "10px",
                },
                userPreviewMainIdentifier: {
                  fontSize: "14px",
                  fontWeight: "600",
                },
                userPreviewSecondaryIdentifier: {
                  fontSize: "12px",
                },
              },
            }}
            signOutOptions={{
              redirectUrl: "/",
              callback: async () => {
                // Usar safeLogout para evitar errores de JSON parsing
                await safeLogout();
              }
            }}
          />
        </div>
      )}

      {/* Acciones: Notificaciones y Tema */}
      <div style={{
        padding: '12px 16px',
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <NotificationBell inSidebar={!isMobile} inMobileMenu={isMobile} />
        <button 
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: 'none',
            background: isDarkMode ? '#374151' : '#f3f4f6',
            color: isDarkMode ? '#f9fafb' : '#1f2937',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          title={isDark ? "Modo claro" : "Modo oscuro"}
          onClick={toggleTheme}
          onMouseEnter={e => e.target.style.background = isDarkMode ? '#4b5563' : '#e5e7eb'}
          onMouseLeave={e => e.target.style.background = isDarkMode ? '#374151' : '#f3f4f6'}
        >
          {isDark ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          )}
        </button>
      </div>

      {/* Navegación de secciones */}
      <div className="sidebar-section sidebar-section--dashboard" style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'flex-start',
        paddingTop: '20px',
        padding: '20px 16px 0 16px'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {sections.filter(section => section.id !== 'suscripcion').map(section => (
            <button
              key={section.id}
              onClick={() => handleSectionChange(section.id)}
              style={{
                padding: '12px 16px',
                border: 'none',
                borderRadius: '8px',
                background: 'transparent',
                color: isDarkMode ? '#e5e7eb' : '#374151',
                fontSize: '14px',
                fontWeight: activeSection === section.id ? '600' : '500',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                textAlign: 'center',
                width: '100%'
              }}
            >
              {getIcon(section.id)}
              <div style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontWeight: '600' }}>{section.name}</div>
                <div style={{ 
                  fontSize: '12px', 
                  opacity: 0.8,
                  color: isDarkMode ? '#9ca3af' : '#6b7280'
                }}>
                  {section.description}
                </div>
              </div>
              {activeSection === section.id && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Botón de Inicio - Parte inferior del sidebar */}
      <div style={{
        padding: '16px',
        borderTop: `1px solid ${isDarkMode ? '#374151' : '#e5e7eb'}`
      }}>
        <button
          onClick={() => {
            // Forzar recarga completa para resetear el estado del dashboard
            window.location.href = '/';
          }}
          style={{
            width: '100%',
            padding: '12px 16px',
            border: 'none',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #f4c542 0%, #e5b939 100%)',
            color: '#1a1a1a',
            fontSize: '14px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            boxShadow: '0 2px 8px rgba(244, 197, 66, 0.25)'
          }}
          onMouseEnter={e => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 4px 12px rgba(244, 197, 66, 0.35)';
          }}
          onMouseLeave={e => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 2px 8px rgba(244, 197, 66, 0.25)';
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/>
            <polyline points="12 19 5 12 12 5"/>
          </svg>
          Ir al Inicio
        </button>
      </div>
    </aside>
  );

  return <SidebarContent />;
};

export default SidebarDashboard;