import React from 'react';
import './PlanoInteractiveButton.css';

/**
 * PlanoInteractiveButton: Botón interactivo para colocar sobre el plano arquitectónico
 * Reutiliza el diseño de los botones móviles del home
 */
export default function PlanoInteractiveButton({ 
  id, 
  label, 
  iconSrc, 
  onClick, 
  position = { left: '50%', top: '50%' },
  isEmpty = false
}) {
  const handleClick = () => {
    if (onClick && !isEmpty) {
      onClick();
    }
  };

  return (
    <div 
      className="plano-interactive-button"
      style={{ 
        position: 'absolute', 
        left: position.left, 
        top: position.top,
        transform: 'translate(-50%, -50%)', // Centra el botón en las coordenadas
        zIndex: 10,
        pointerEvents: isEmpty ? 'none' : 'auto' // Deshabilitar interacción en botones vacíos
      }}
    >
      <button 
        className="plano-button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        disabled={isEmpty}
      >
        {iconSrc && (
          <img 
            src={iconSrc} 
            alt={label} 
            className="plano-button-icon"
          />
        )}
      </button>
    </div>
  );
}
