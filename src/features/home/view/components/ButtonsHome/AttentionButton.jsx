import React from 'react';
import './AttentionButton.css';

export default function AttentionButton({
  label = '',
  icon = null,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  position = 'bottom-center', // 'bottom-center' | 'bottom-right' | 'bottom-left'
  absolute = true, // si false, el botón se comporta inline dentro de un wrapper posicionado
  className = '',
}) {
  const posClass =
    absolute ? (
      position === 'bottom-right' ? 'attention-pos-bottom-right' :
      position === 'bottom-left' ? 'attention-pos-bottom-left' : 'attention-pos-bottom-center'
    ) : '';

  return (
    <button
      type="button"
      className={`attention-button attention-twinkle ${absolute ? '' : 'attention-button--inline'} ${posClass} ${className}`}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      aria-label={label}
    >
      <span className="attention-aura" aria-hidden="true" />
      {icon}
      {label && <span className="attention-button__label">{label}</span>}
    </button>
  );
}
