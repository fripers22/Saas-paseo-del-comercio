import React from 'react';

export default function RefPoint({ variant = 'desktop', ariaLabel = 'Referencia' }) {
  const isMobile = variant === 'mobile';
  const styleBase = { position: 'absolute', width: '12px', height: '12px', borderRadius: '50%' };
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

  // Al montar, sincroniza variables CSS en el contenedor más cercano (.hero-fullscreen)
  // para que el zoom de la imagen utilice el mismo origen.
  // No es necesario si ya se definen por CSS/inline, pero ayuda si el RefPoint se posiciona dinámicamente.
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    
    const el = document.querySelector('.hero-fullscreen');
    if (!el) return;
    const style = getComputedStyle(el);
    const x = style.getPropertyValue(isMobile ? '--ref-mobile-x' : '--ref-desktop-x') || '50%';
    const y = style.getPropertyValue(isMobile ? '--ref-mobile-y' : '--ref-desktop-y') || '50%';
    el.style.setProperty('--zoom-origin-x', x.trim());
    el.style.setProperty('--zoom-origin-y', y.trim());
  }, [isMobile]);

  return (
    <>
      <style>{`
        .ref-point.desktop { display: block; }
        .ref-point.mobile { display: none; }
        @media (max-width: 768px) {
          .ref-point.desktop { display: none; }
          .ref-point.mobile { display: block; }
        }
      `}</style>
      <div className={`ref-point ${isMobile ? 'mobile' : 'desktop'}`} aria-label={ariaLabel} style={style} />
    </>
  );
}
