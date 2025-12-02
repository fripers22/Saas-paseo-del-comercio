import React from 'react';

// Pizza a color con forma de porción clásica (triángulo + borde curvo)
export default function ColoredPizzaIcon({ size = 64 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Borde (masa) */}
      <path
        d="M10 20 C 24 12, 40 12, 54 18"
        fill="none"
        stroke="#B45309"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Porción (triángulo) */}
      <path
        d="M12 22 L 44 34 L 20 50 Z"
        fill="#FBBF24"
        stroke="#92400E"
        strokeWidth="2"
      />
      {/* Queso */}
      <path
        d="M14 24 L 42 34 L 22 46 Z"
        fill="#FDE68A"
      />
      {/* Pepperoni */}
      <circle cx="26" cy="30" r="3.6" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1" />
      <circle cx="34" cy="33" r="3.2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1" />
      <circle cx="24" cy="39" r="3.2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1" />
      {/* Detalle sombra ligera para profundidad */}
      <path d="M20 50 L 44 34" stroke="#A16207" strokeWidth="1.5" opacity="0.35" />
    </svg>
  );
}
