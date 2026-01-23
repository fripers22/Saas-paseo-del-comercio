import { useEffect, useState } from 'react';

export default function LoadingTransition({ isVisible, isDark }) {
  const [opacity, setOpacity] = useState(0);
  const [displayNone, setDisplayNone] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setDisplayNone(false);
      setOpacity(1);
    } else {
      const timer = setTimeout(() => {
        setDisplayNone(true);
      }, 600);
      setOpacity(0);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  return (
    <>
      {!displayNone && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: isDark
              ? 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%)'
              : 'linear-gradient(135deg, #ffffff 0%, #f9f9f9 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            opacity: opacity,
            transition: 'opacity 0.6s ease',
            backdropFilter: 'blur(8px)',
            margin: 0,
            padding: 0,
            border: 'none'
          }}
        >
          {/* Elementos decorativos de fondo */}
          <div
            style={{
              position: 'absolute',
              width: '400px',
              height: '400px',
              borderRadius: '50%',
              background: isDark
                ? 'radial-gradient(circle, rgba(212,175,55,0.1) 0%, rgba(212,175,55,0) 70%)'
                : 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, rgba(212,175,55,0) 70%)',
              animation: 'float 6s ease-in-out infinite',
              pointerEvents: 'none'
            }}
          />

          <div style={{ textAlign: 'center', zIndex: 10 }}>
            {/* Logo Animado - Anillo */}
            <div
              style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'transparent',
                border: `4px solid ${isDark ? 'rgba(212,175,55,0.2)' : 'rgba(212,175,55,0.15)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 2rem',
                position: 'relative',
                boxShadow: isDark
                  ? '0 0 40px rgba(212, 175, 55, 0.15), inset 0 0 40px rgba(212, 175, 55, 0.05)'
                  : '0 0 40px rgba(212, 175, 55, 0.1), inset 0 0 40px rgba(212, 175, 55, 0.03)'
              }}
            >
              {/* Anillo giratorio exterior */}
              <div
                style={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  border: '3px solid transparent',
                  borderTop: '3px solid #d4af37',
                  animation: 'spin 3s linear infinite',
                  top: 0,
                  left: 0
                }}
              />

              {/* Contenedor interior del ícono */}
              <div
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  background: isDark
                    ? 'linear-gradient(135deg, #d4af37 0%, #b8921d 100%)'
                    : 'linear-gradient(135deg, #d4af37 0%, #c19a1f 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.5rem',
                  position: 'relative',
                  boxShadow: isDark
                    ? '0 8px 32px rgba(212, 175, 55, 0.4), inset 0 -2px 8px rgba(0,0,0,0.3)'
                    : '0 8px 32px rgba(212, 175, 55, 0.25), inset 0 -2px 8px rgba(0,0,0,0.1)',
                  animation: 'pulse-glow 2s ease-in-out infinite',
                  zIndex: 1
                }}
              >
                🏪
              </div>
            </div>

            {/* Título principal */}
            <h2
              style={{
                color: isDark ? '#f3f4f6' : '#111111',
                fontSize: '1.8rem',
                fontWeight: '700',
                margin: '0 0 0.5rem',
                letterSpacing: '-0.5px',
                textShadow: isDark ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.05)',
                animation: 'fade-in 0.8s ease'
              }}
            >
              Cargando...
            </h2>

            {/* Descripción elegante */}
            <p
              style={{
                color: isDark ? '#9ca3af' : '#666666',
                fontSize: '1rem',
                fontWeight: '400',
                margin: '0 0 2rem',
                letterSpacing: '0.3px',
                maxWidth: '300px',
                lineHeight: '1.6',
                animation: 'fade-in 1s ease 0.2s both'
              }}
            >
              Preparando la mejor experiencia para ti...
            </p>

            {/* Indicador de progreso - Puntos animados mejorados */}
            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                justifyContent: 'center'
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: '#d4af37',
                    animation: `bounce-advanced 1.4s infinite ease-in-out`,
                    animationDelay: `${i * 0.16}s`,
                    boxShadow: '0 0 8px rgba(212, 175, 55, 0.6)',
                    filter: 'drop-shadow(0 0 4px rgba(212, 175, 55, 0.4))'
                  }}
                />
              ))}
            </div>

            {/* Línea decorativa inferior */}
            <div
              style={{
                marginTop: '2rem',
                width: '60px',
                height: '2px',
                background: isDark
                  ? 'linear-gradient(90deg, transparent, #d4af37, transparent)'
                  : 'linear-gradient(90deg, transparent, #d4af37, transparent)',
                margin: '2rem auto 0',
                animation: 'expand 1.5s ease-in-out infinite'
              }}
            />
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes bounce-advanced {
          0%,
          100% {
            opacity: 0.4;
            transform: translateY(0) scale(0.8);
          }
          50% {
            opacity: 1;
            transform: translateY(-12px) scale(1);
          }
        }

        @keyframes pulse-glow {
          0%,
          100% {
            box-shadow: 0 8px 32px rgba(212, 175, 55, 0.4), inset 0 -2px 8px rgba(0, 0, 0, 0.3);
          }
          50% {
            box-shadow: 0 12px 48px rgba(212, 175, 55, 0.6), inset 0 -2px 8px rgba(0, 0, 0, 0.3);
          }
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) translateX(0px);
          }
          25% {
            transform: translateY(-20px) translateX(-15px);
          }
          50% {
            transform: translateY(-30px) translateX(0px);
          }
          75% {
            transform: translateY(-20px) translateX(15px);
          }
        }

        @keyframes expand {
          0%,
          100% {
            width: 60px;
            opacity: 0.5;
          }
          50% {
            width: 80px;
            opacity: 1;
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
