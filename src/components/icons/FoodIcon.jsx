import React from 'react';

export default function FoodIcon({ size = 28, variant = 'color', color = '#ffffff' }) {
  if (variant === 'mono') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.5" fill="none"/>
        <circle cx="12" cy="12" r="3.5" stroke={color} strokeWidth="1.5" fill="none"/>
        <path d="M4 3 v6 c0 0.8 0.6 1.5 1.4 1.5 h0 c0.8 0 1.4 -0.7 1.4 -1.5 V3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M4 6 h2.8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M19 3 c-1.2 2.8 -1.2 6.2 0 9 l-2.2 2.2 c-0.8 0.8 -2.1 0.8 -2.9 0 l0 0 c-0.8 -0.8 -0.8 -2.1 0 -2.9 L19 3z" fill={color}/>
      </svg>
    );
  }

  // Variante a color (plato, comida, cubiertos)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Plato */}
      <circle cx="12" cy="12" r="9" fill="#E8F1FF"/>
      <circle cx="12" cy="12" r="7.2" fill="#FFFFFF" stroke="#AFC7FF" strokeWidth="0.8"/>
      {/* Comida (base) */}
      <ellipse cx="12" cy="12.5" rx="4.2" ry="2.3" fill="#F4C95D"/>
      {/* Salsas/detalle */}
      <path d="M8.6 12.4c.6-.5 1.6-.8 2.7-.8 1.1 0 2.1.3 2.7.8-.5.4-1.5.7-2.7.7-1.2 0-2.2-.3-2.7-.7Z" fill="#E67E22" opacity=".9"/>
      {/* Guarnición verde */}
      <circle cx="14.9" cy="11.2" r="0.9" fill="#34A853"/>
      <circle cx="9.3" cy="11.2" r="0.8" fill="#34A853"/>
      {/* Cubiertos (grises) */}
      <rect x="4.2" y="3" width="0.9" height="6.2" rx="0.4" fill="#8A8A8A"/>
      <rect x="5.5" y="3" width="0.9" height="6.2" rx="0.4" fill="#8A8A8A"/>
      <rect x="6.8" y="3" width="0.9" height="6.2" rx="0.4" fill="#8A8A8A"/>
      <rect x="5.5" y="9.2" width="0.9" height="1.3" rx="0.3" fill="#8A8A8A"/>
      {/* Cuchillo al otro lado */}
      <path d="M18.7 3c-1.1 2.6-1.1 5.6 0 8.2l-2 2c-.7.7-1.9.7-2.6 0h0c-.7-.7-.7-1.9 0-2.6L18.7 3Z" fill="#9E9E9E"/>
    </svg>
  );
}
