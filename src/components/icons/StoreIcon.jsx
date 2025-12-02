import React from 'react';

export default function StoreIcon({ size = 18, variant = 'color', color = '#111' }) {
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
        <path d="M3 7 L21 7 L20 10 C19.8 10.6 19.2 11 18.5 11 H5.5 C4.8 11 4.2 10.6 4 10 L3 7 Z" stroke={color} strokeWidth="1.5" fill="none"/>
        <path d="M5 11 V20 H19 V11" stroke={color} strokeWidth="1.5" fill="none"/>
        <rect x="7" y="14" width="4" height="6" stroke={color} strokeWidth="1.5" fill="none"/>
        <path d="M3 7 L5 4 H19 L21 7" stroke={color} strokeWidth="1.5" fill="none"/>
      </svg>
    );
  }

  // Variante a color
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Techo */}
      <path d="M3 7 L5 4 H19 L21 7" fill="#FF6B6B"/>
      {/* Toldo y línea superior */}
      <path d="M3 7 L21 7 L20 10 C19.8 10.6 19.2 11 18.5 11 H5.5 C4.8 11 4.2 10.6 4 10 L3 7 Z" fill="#FFA07A"/>
      {/* Fachada */}
      <path d="M5 11 V20 H19 V11" fill="#FFF3E0"/>
      {/* Puerta */}
      <rect x="7" y="14" width="4" height="6" rx="0.8" fill="#4F8EF7"/>
      {/* Ventana */}
      <rect x="13" y="14" width="4" height="4" rx="0.8" fill="#C8E6FF"/>
      {/* Delineado sutil */}
      <path d="M3 7 L21 7 L20 10 C19.8 10.6 19.2 11 18.5 11 H5.5 C4.8 11 4.2 10.6 4 10 L3 7 Z" fill="none" stroke="#D96C4F" strokeWidth="0.6"/>
      <path d="M5 11 V20 H19 V11" fill="none" stroke="#E0C9A6" strokeWidth="0.6"/>
    </svg>
  );
}
