import React, { useState } from "react";
import "./DashboardHeader.css";
import { SearchProvider } from "./SellerProductsGrid";

const DashboardHeader = () => {
  const [search, setSearch] = useState("");
  // Actualizar el contexto global de búsqueda
  // En este ejemplo, el contexto se maneja en DashboardHomePage
  const handleSearch = (e) => {
    e.preventDefault();
    // No se hace nada aquí, el filtro es reactivo
  };

  return (
    <header className="dashboard-header">
      <form className="dashboard-search-form" onSubmit={handleSearch}>
        <input
          type="text"
          className="dashboard-search-input"
          placeholder="Buscar en tu tienda..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button type="submit" className="dashboard-search-btn" aria-label="Buscar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </button>
      </form>
      <div className="dashboard-header-actions">
        <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className="dashboard-header-icon" title="WhatsApp">
          <img src="/public/assets/IconsButtonsHome/lupa.avif" alt="WhatsApp" style={{width:24, height:24}} />
        </a>
        <button className="dashboard-header-icon" title="Notificaciones">
          <span role="img" aria-label="Notificaciones">🔔</span>
        </button>
        <button className="dashboard-header-icon" title="Cuenta">
          <span role="img" aria-label="Cuenta">👤</span>
        </button>
      </div>
    </header>
  );
};

export default DashboardHeader;
