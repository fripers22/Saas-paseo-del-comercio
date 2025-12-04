import React, { useState } from 'react';
import AttentionButton from './AttentionButton';
import MiniInfoCard from '../ModalsHome/MiniInfoCard';

/**
 * PlazaMarker: botón reutilizable + mini modal (popover) para marcar una plaza.
 * - Reutilizable múltiples veces en HomePage.
 * - Icono opcional: pásalo vía iconSrc; si no, el botón no muestra icono.
 * - onClick independiente por instancia.
 */
export default function PlazaMarker({
  id,
  label = '',
  iconSrc, // opcional
  onClick,
  // Posicionamiento absoluto del wrapper (left/top en %, px, etc.)
  wrapperStyle = { position: 'absolute', zIndex: 24 },
  wrapperClassName = '',
  // Props del popover/modal
  title = '',
  storeCount = 0,
  floorNumber = 1,
  placement = 'right',
}) {
  const [hover, setHover] = useState(false);

  return (
    <div
      style={wrapperStyle}
      className={wrapperClassName}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      data-plaza-id={id}
    >
      <AttentionButton
        label={label}
        position="bottom-center"
        absolute={false}
        icon={iconSrc ? (
          <img 
            src={iconSrc} 
            width={100} 
            height={100} 
            alt={label || 'Plaza'} 
            style={{ display: 'block' }}
            className="plaza-marker-icon"
          />
        ) : null}
        onClick={onClick}
      />
      <div style={{ position: 'relative' }}>
        <MiniInfoCard
          title={title || label}
          storeCount={storeCount}
          floorNumber={floorNumber}
          placement={placement}
          visible={hover}
        />
      </div>
    </div>
  );
}
