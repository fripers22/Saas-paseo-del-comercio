import React from 'react';

// Icono de cubiertos con color (tenedor y cuchillo cruzados, rellenos)
export default function ColoredCutleryIcon({ size = 96 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="knifeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9CA3AF" />
          <stop offset="100%" stopColor="#6B7280" />
        </linearGradient>
        <linearGradient id="forkGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D1D5DB" />
          <stop offset="100%" stopColor="#A3A3A3" />
        </linearGradient>
      </defs>
      {/* Cuchillo relleno */}
      <path
        d="M44 10 L50 16 C52 18 52 21 50 23 L30 43 L26 39 L44 21 C46 19 46 16 44 14 Z"
        fill="url(#knifeGrad)"
        stroke="#374151"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tenedor relleno */}
      <path
        d="M18 22 C18 25 20 27 22 29 L38 45 L34 49 L18 33 C16 31 14 29 14 26 Z"
        fill="url(#forkGrad)"
        stroke="#374151"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Púas del tenedor */}
      <g stroke="#374151" strokeWidth="2">
        <path d="M20 12 L22 20" />
        <path d="M24 12 L26 20" />
        <path d="M28 12 L30 20" />
      </g>
    </svg>
  );
}
