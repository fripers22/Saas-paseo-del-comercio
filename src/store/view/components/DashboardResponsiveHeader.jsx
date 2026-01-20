import React, { useState } from "react";
import { useTheme } from '../../../shared/context/ThemeContext';
// CSS importado en _app.jsx

const DashboardResponsiveHeader = ({ 
  onMenuToggle, 
  activeSection = 'productos',
  onSectionChange,
  isMobileMenuOpen = false 
}) => {
  const [search, setSearch] = useState("");
  const { theme, toggleTheme, isDark } = useTheme();

  const handleSearch = (e) => {
    e.preventDefault();
    // Implementar búsqueda en dashboard
    console.log('Buscar en dashboard algo:', search);
  };

  return (
    <header className="dashboard-responsive-header">
      {/* Primera fila: Logo + Búsqueda + Hamburguesa + Acciones */}
      <div className="dashboard-header-content">
        
        {/* 🎨 Logo/Título del Dashboard */}
        <div className="dashboard-brand">
          <h1 className="dashboard-title">
            <span className="dashboard-icon">🛍️</span>
            <span className="dashboard-title-text">Panel de control</span>
          </h1>
        </div>

        {/* 🔍 Barra de búsqueda (desktop) */}
        <div className="header-center header-center-desktop">
          <div className="header-search-wrapper">
            <div className="header-search">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="search"
                  inputMode="search"
                  className="search-input"
                  placeholder="Buscar tiendas, productos o servicios..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoComplete="off"
                />
                <button type="submit" className="search-btn" aria-label="Buscar">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* ⚡ Acciones del header (desktop) */}
        <div className="dashboard-header-actions dashboard-header-actions-desktop">
          <button className="dashboard-action-btn" title="Notificaciones">
            <span className="action-icon">🔔</span>
          </button>
          <button 
            className="dashboard-action-btn dashboard-theme-toggle" 
            title={isDark ? "Modo claro" : "Modo oscuro"}
            onClick={toggleTheme}
          >
            <div className="theme-toggle-icon">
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
            </div>
          </button>
        </div>

        {/* 🍔 Botón de menú móvil - controla sidebar (A LA DERECHA) */}
        <button 
          className="dashboard-menu-toggle"
          onClick={onMenuToggle}
          aria-label="Abrir menú de navegación"
        >
          <span className="menu-icon">
            {isMobileMenuOpen ? '✕' : '☰'}
          </span>
        </button>
      </div>

      {/* Segunda fila móvil: Búsqueda (75%) + Acciones (25%) */}
      <div className="dashboard-header-search-row">
        {/* Búsqueda 75% */}
        <div className="header-search-mobile">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="search"
              inputMode="search"
              className="search-input"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
            <button type="submit" className="search-btn" aria-label="Buscar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
            </button>
          </form>
        </div>

        {/* Acciones 25% */}
        <div className="dashboard-header-actions-mobile">
          <button className="dashboard-action-btn-mobile" title="Notificaciones">
            <span className="action-icon">🔔</span>
          </button>
          <button 
            className="dashboard-action-btn-mobile dashboard-theme-toggle" 
            title={isDark ? "Modo claro" : "Modo oscuro"}
            onClick={toggleTheme}
          >
            <div className="theme-toggle-icon">
              {isDark ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};

export default DashboardResponsiveHeader;