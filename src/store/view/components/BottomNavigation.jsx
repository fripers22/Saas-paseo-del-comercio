import React from 'react';
import { useRouter } from 'next/router';
import * as TablerIcons from '@tabler/icons-react';

/**
 * 📱 Bottom Navigation - Barra de navegación inferior para mobile
 * Solo visible en dispositivos móviles (≤767px)
 * Diseño dark mode con ítem activo en dorado
 */
export default function BottomNavigation({ activeSection, onSectionChange }) {
  const router = useRouter();
  // SVG Icons reutilizados del sidebar
  const getIcon = (iconType) => {
    const iconStyle = { width: '24px', height: '24px' };
    
    switch(iconType) {
      case 'inicio':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
      case 'productos':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
      case 'estadisticas':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
      case 'organizacion':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
      case 'informacion':
        return <svg style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
      default:
        return null;
    }
  };

  const navigationItems = [
    {
      id: 'inicio',
      label: 'Inicio',
      icon: 'inicio'
    },
    {
      id: 'productos',
      label: 'Productos',
      icon: 'productos'
    },
    {
      id: 'estadisticas',
      label: 'Estadísticas',
      icon: 'estadisticas'
    },
    {
      id: 'organizacion',
      label: 'Organización',
      icon: 'organizacion'
    },
    {
      id: 'informacion',
      label: 'Tienda',
      icon: 'informacion'
    }
  ];

  return (
    <nav className="bottom-navigation">
      {navigationItems.map((item) => {
        const isActive = activeSection === item.id;

        return (
          <button
            key={item.id}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => {
              if (item.id === 'inicio') {
                router.push('/');
              } else {
                onSectionChange(item.id);
              }
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            {getIcon(item.icon)}
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
