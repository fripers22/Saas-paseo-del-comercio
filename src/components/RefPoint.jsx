import React from 'react';

// Punto de referencia reutilizable con estilos encapsulados.
// Props:
// - variant: 'desktop' | 'mobile'
// - ariaLabel: string
export default function RefPoint({ variant = 'desktop', ariaLabel = 'Referencia' }) {
  const isMobile = variant === 'mobile';
  const styleBase = {
    position: 'absolute',
    width: '12px',
    height: '12px',
    borderRadius: '50%'};
  const style = {
    ...styleBase,
    border: '2px solid transparent',
    background: 'trasparent',
    boxShadow: 'transparent',
    transform: 'translate(-50%, -50%)',
    zIndex: 5,
    left: isMobile ? 'var(--ref-mobile-x, 50%)' : 'var(--ref-desktop-x, 50%)',
    top: isMobile ? 'var(--ref-mobile-y, 50%)' : 'var(--ref-desktop-y, 50%)',
  };

  return (
    <>
      <style>{`
        /* Mostrar sólo el punto correspondiente al breakpoint */
        .ref-point.desktop { display: block; }
        .ref-point.mobile { display: none; }
        @media (max-width: 768px) {
          .ref-point.desktop { display: none; }
          .ref-point.mobile { display: block; }
        }
      `}</style>
      <div
        className={`ref-point ${isMobile ? 'mobile' : 'desktop'}`}
        aria-label={ariaLabel}
        style={style}
      />
    </>
  );
}
