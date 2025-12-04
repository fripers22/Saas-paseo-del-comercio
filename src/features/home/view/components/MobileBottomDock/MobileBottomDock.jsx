import React from 'react';

const MobileBottomDock = ({ onPlanosClick }) => {
  return (
    <div className="mobile-bottom-dock">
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
