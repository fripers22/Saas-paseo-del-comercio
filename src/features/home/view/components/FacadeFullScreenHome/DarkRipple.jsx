import React from 'react';

// Círculo oscuro que se expande desde el origen del zoom (versión Home).
// Mantiene la misma API que el original para onComplete.
export default function DarkRipple({ onComplete }) {
  const style = {
    position: 'absolute',
    left: 'var(--zoom-origin-x)',
    top: 'var(--zoom-origin-y)',
    width: '10vmax',
    height: '10vmax',
    transform: 'translate(-50%, -50%) scale(0)',
    transformOrigin: 'var(--zoom-origin-x) var(--zoom-origin-y)',
    borderRadius: '50%',
    background: '#000',
    opacity: 0,
    pointerEvents: 'none',
    zIndex: 9,
    willChange: 'transform, opacity',
  };

  return (
    <>
      <style>{` 
        .zoom-active .dark-ripple { animation: ripple-grow 2s ease-out forwards; }
        @keyframes ripple-grow {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0.0; }
          50% { opacity: 0.6; }
          100% { transform: translate(-50%, -50%) scale(20); opacity: 1.0; }
        }
      `}</style>
      <div
        className="dark-ripple"
        aria-hidden="true"
        style={style}
        onAnimationEnd={(e) => {
          if (e.animationName === 'ripple-grow' && typeof onComplete === 'function') {
            onComplete();
          }
        }}
      />
    </>
  );
}
