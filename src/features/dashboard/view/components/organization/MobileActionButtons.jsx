import React, { useState, useEffect } from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import { NotificationBell } from '../../../../../shared/components/Notifications';
import OrganizationActionsMenu from './OrganizationActionsMenu';

/**
 * Componente: Botón de tema (Sol/Luna)
 */
const ThemeToggleButton = ({ isDark, isDarkMode, toggleTheme }) => (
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
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
    }}
    title={isDark ? "Modo claro" : "Modo oscuro"}
    onClick={toggleTheme}
    onMouseEnter={e => {
      e.target.style.background = isDarkMode ? '#4b5563' : '#e5e7eb';
      e.target.style.transform = 'scale(1.05)';
    }}
    onMouseLeave={e => {
      e.target.style.background = isDarkMode ? '#374151' : '#f3f4f6';
      e.target.style.transform = 'scale(1)';
    }}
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
);

/**
 * Componente: Botones de acción móvil (Notificaciones + Tema + Menú Organización)
 * SOLO visible en dispositivos móviles
 */
const MobileActionButtons = ({ 
  isDarkMode,
  isAnfitrion,
  onEdit,
  onDelete,
  onLeave,
  isDeleting,
  isLeaving,
  showOrgMenu = false
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [isTabletOrMobile, setIsTabletOrMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      // Incluir tablets (hasta 1024px) para modal fullscreen de notificaciones
      setIsTabletOrMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div style={{
      display: 'flex',
      gap: '8px',
      justifyContent: 'flex-end',
      marginBottom: '1rem',
      padding: '0.5rem 0'
    }}>
      {/* Botón de Notificaciones */}
      <div style={{
        width: '40px',
        height: '40px'
      }}>
        <NotificationBell inSidebar={false} useFullscreenModal={isTabletOrMobile} />
      </div>
      
      {/* Botón de Tema */}
      <ThemeToggleButton 
        isDark={isDark} 
        isDarkMode={isDarkMode} 
        toggleTheme={toggleTheme} 
      />

      {/* Menú de Organización (3 puntos) */}
      {showOrgMenu && (
        <OrganizationActionsMenu
          isAnfitrion={isAnfitrion}
          onEdit={onEdit}
          onDelete={onDelete}
          onLeave={onLeave}
          isDeleting={isDeleting}
          isLeaving={isLeaving}
        />
      )}
    </div>
  );
};

export default MobileActionButtons;
