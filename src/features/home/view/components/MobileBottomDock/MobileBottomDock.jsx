import React from 'react';

const MobileBottomDock = ({ onSearchClick, onPlanosClick }) => {
  return (
    <div className="mobile-bottom-dock">
      {/* Botón de búsqueda con icono de lupa */}
      <button
        className="dock-btn dock-btn-search"
        onClick={onSearchClick}
        aria-label="Buscar"
      >
        <img
          src="/assets/IconsButtonsHome/lupa.avif"
          alt="Buscar"
          className="dock-icon"
        />
      </button>

      {/* Botón de planos */}
      <button
        className="dock-btn dock-btn-planos"
        onClick={onPlanosClick}
        aria-label="Ver planos"
      >
        <img
          src="/assets/IconsButtonsHome/planos.avif"
          alt="Planos"
          className="dock-icon"
        />
      </button>
    </div>
  );
};

export default MobileBottomDock;
