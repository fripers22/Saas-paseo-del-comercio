import React, { useState } from "react";
// CSS importado en _app.jsx

const DashboardResponsiveHeader = ({ 
  onMenuToggle, 
  activeSection = 'productos',
  onSectionChange,
  isMobileMenuOpen = false 
}) => {
  const [search, setSearch] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Detectar tema actual
  React.useEffect(() => {
    const theme = document.documentElement.getAttribute('data-theme');
    setIsDarkMode(theme === 'dark');
  }, []);

  // Toggle de tema
  const toggleTheme = () => {
    const newTheme = isDarkMode ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    setIsDarkMode(!isDarkMode);
    localStorage.setItem('theme', newTheme);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Implementar búsqueda en dashboard
    console.log('Buscar en dashboard:', search);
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

        {/* 🔍 Barra de búsqueda del home adaptada */}
        <div className="dashboard-search-wrapper">
          <form className="dashboard-search-form" onSubmit={handleSearch}>
            <img
              className="dashboard-search-icon"
              src="/assets/IconsButtonsHome/lupa.avif"
              alt="Buscar"
              width={32}
              height={32}
            />
            <input
              type="text"
              className="dashboard-search-input"
              placeholder="Plaza, producto, precio..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button 
              type="submit" 
              className="dashboard-search-btn" 
              aria-label="Buscar"
            >
              <span className="search-arrow">▶</span>
            </button>
          </form>
        </div>

        {/* ⚡ Acciones del header */}
        <div className="dashboard-header-actions">
          <button className="dashboard-action-btn" title="Notificaciones">
            <span className="action-icon">🔔</span>
          </button>
          <button 
            className="dashboard-action-btn" 
            title={isDarkMode ? "Modo claro" : "Modo oscuro"}
            onClick={toggleTheme}
          >
            <span className="action-icon">{isDarkMode ? '☀️' : '🌙'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default DashboardResponsiveHeader;