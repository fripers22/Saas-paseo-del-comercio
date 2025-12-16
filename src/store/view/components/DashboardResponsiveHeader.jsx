import React, { useState } from "react";
// CSS importado en _app.jsx

const DashboardResponsiveHeader = ({ 
  onMenuToggle, 
  activeSection = 'productos',
  onSectionChange,
  isMobileMenuOpen = false 
}) => {
  const [search, setSearch] = useState("");

  // Secciones del dashboard (navegación específica, no home)
  const dashboardSections = [
    { 
      id: 'productos', 
      label: 'Productos', 
      icon: '📦',
      description: 'Gestionar productos'
    },
    { 
      id: 'estadisticas', 
      label: 'Estadísticas', 
      icon: '📊',
      description: 'Ver métricas y rendimiento'
    },
    { 
      id: 'categorias', 
      label: 'Categorías', 
      icon: '🏷️',
      description: 'Organizar productos'
    },
    { 
      id: 'enlaces', 
      label: 'Enlaces', 
      icon: '🔗',
      description: 'Enlaces útiles'
    },
    { 
      id: 'suscripcion', 
      label: 'Suscripción', 
      icon: '💳',
      description: 'Gestionar plan'
    }
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    // Implementar búsqueda en dashboard
    console.log('Buscar en dashboard:', search);
  };

  const handleSectionClick = (sectionId) => {
    if (onSectionChange) {
      onSectionChange(sectionId);
    }
    // Cerrar menú móvil después de seleccionar
    if (isMobileMenuOpen && onMenuToggle) {
      onMenuToggle();
    }
  };

  return (
    <header className="dashboard-responsive-header">
      <div className="dashboard-header-content">
        
        {/* 🍔 Botón de menú móvil - controla sidebar */}
        <button 
          className="dashboard-menu-toggle"
          onClick={onMenuToggle}
          aria-label="Abrir menú de navegación"
        >
          <span className="menu-icon">
            {isMobileMenuOpen ? '✕' : '☰'}
          </span>
        </button>

        {/* 🎨 Logo/Título del Dashboard */}
        <div className="dashboard-brand">
          <h1 className="dashboard-title">
            <span className="dashboard-icon">🛍️</span>
            <span className="dashboard-title-text">Dashboard</span>
          </h1>
        </div>

        {/* 🧭 Navegación del Dashboard (desktop) */}
        <nav className="dashboard-navigation-desktop">
          {dashboardSections.map(section => (
            <button
              key={section.id}
              onClick={() => handleSectionClick(section.id)}
              className={`dashboard-nav-btn ${
                activeSection === section.id ? 'active' : ''
              }`}
              title={section.description}
            >
              <span className="nav-icon">{section.icon}</span>
              <span className="nav-label">{section.label}</span>
            </button>
          ))}
        </nav>

        {/* 🔍 Barra de búsqueda */}
        <form className="dashboard-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            className="dashboard-search-input"
            placeholder="Buscar productos, estadísticas..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button 
            type="submit" 
            className="dashboard-search-btn" 
            aria-label="Buscar"
          >
            <span className="search-icon">🔍</span>
          </button>
        </form>

        {/* ⚡ Acciones del header */}
        <div className="dashboard-header-actions">
          <button className="dashboard-action-btn" title="Notificaciones">
            <span className="action-icon">🔔</span>
          </button>
          <button className="dashboard-action-btn" title="Configuración">
            <span className="action-icon">⚙️</span>
          </button>
          <button className="dashboard-action-btn" title="Ayuda">
            <span className="action-icon">❓</span>
          </button>
        </div>
      </div>

      {/* 📱 Navegación móvil (overlay) */}
      {isMobileMenuOpen && (
        <div className="dashboard-navigation-mobile">
          <div className="mobile-nav-content">
            <h3 className="mobile-nav-title">Secciones del Dashboard</h3>
            {dashboardSections.map(section => (
              <button
                key={section.id}
                onClick={() => handleSectionClick(section.id)}
                className={`mobile-nav-btn ${
                  activeSection === section.id ? 'active' : ''
                }`}
              >
                <span className="mobile-nav-icon">{section.icon}</span>
                <div className="mobile-nav-info">
                  <span className="mobile-nav-label">{section.label}</span>
                  <span className="mobile-nav-desc">{section.description}</span>
                </div>
                {activeSection === section.id && (
                  <span className="mobile-nav-active">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default DashboardResponsiveHeader;