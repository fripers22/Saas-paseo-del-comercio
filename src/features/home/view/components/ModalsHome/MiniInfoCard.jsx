import React from 'react';
import './MiniInfoCard.css';

export default function MiniInfoCard({
  title,
  storeCount,
  floorNumber,
  placement = 'right', // 'right' | 'left' | 'top' | 'bottom'
  visible = false,
  className = '',
  
}) {
    const placeClass = 
      placement === 'left' ? 'mini-info-left' :
      placement === 'top' ? 'mini-info-top' :
      placement === 'bottom' ? 'mini-info-bottom' : 'mini-info-right';
    const offsetStyle = undefined;

  return (
      <div className={`mini-info-card ${placeClass} ${visible ? 'visible' : ''} ${className}`} role="dialog" aria-hidden={!visible}>
      <h4 className="mini-info-card__title">{title}</h4>
      <div className="mini-info-card__row">
        <img src="/assets/IconsButtonsHome/tienda.avif" width={18} height={18} alt="Tienda" style={{display:'block'}} />
        <span>Tiendas:</span>
        <strong>{storeCount}</strong>
      </div>
      <div className="mini-info-card__row">
        <span className="mini-info-card__muted">Piso:</span>
        <strong>{floorNumber}</strong>
      </div>
    </div>
  );
}
