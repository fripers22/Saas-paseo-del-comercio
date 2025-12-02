import './FacadeFullScreen.css';
import { useEffect, useRef, useState } from 'react';
import RefPoint from './RefPoint';
import DarkRipple from './DarkRipple';
import useResponsiveZoomOrigin from '../hooks/useResponsiveZoomOrigin';

// Fachada a pantalla completa con puntos de referencia y efecto de zoom
const FacadeFullScreen = ({
  mobileImage = '/assets/fachadamobile.avif',
  desktopImage = '/assets/fachada.avif',
  alt = 'Fachada del Centro Comercial Paseo del Comercio',
  overlayText,
  debugVariant = false,
  zoomOnLoad = true,
  onIntroComplete,
  showReferencePoints = true,
  showRipple = true,
  imgLoading = 'eager',
  imgFetchPriority = 'high',
  children
}) => {
  const [currentSrc, setCurrentSrc] = useState(desktopImage);
  const [imgError, setImgError] = useState(false);
  const [triedFallback, setTriedFallback] = useState(false);
  const [zoomClass, setZoomClass] = useState('');
  const containerRef = useRef(null);

  const choose = () => {
    const w = window.innerWidth;
    setCurrentSrc(w < 768 ? mobileImage : desktopImage);
  };

  const getAdaptiveDelay = () => {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return 0; // evitar animación en usuarios con reduce motion
    const w = window.innerWidth;
    const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 8;
    const mem = typeof navigator !== 'undefined' && navigator.deviceMemory ? navigator.deviceMemory : 8;
    const isMobile = w < 768;
    const isLowEnd = cores <= 4 || mem <= 4;
    // En móviles o low-end, demoramos más el inicio del zoom para permitir LCP estable
    return (isMobile || isLowEnd) ? 3500 : 2000;
  };

  useEffect(() => {
    choose();
    let timerId;
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (zoomOnLoad && !prefersReduced) {
      const delay = getAdaptiveDelay();
      timerId = setTimeout(() => {
        setZoomClass('zoom-active');
      }, delay);
    }
    window.addEventListener('resize', choose);
    return () => {
      window.removeEventListener('resize', choose);
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  // Si cambian las imágenes de entrada, recalcular el src actual
  useEffect(() => {
    setCurrentSrc(desktopImage);
    // Reaplicar la lógica de selección por ancho
    const w = window.innerWidth;
    setCurrentSrc(w < 768 ? mobileImage : desktopImage);
  }, [mobileImage, desktopImage]);

  useResponsiveZoomOrigin(containerRef);

  const completedRef = useRef(false);

  return (
    <div ref={containerRef} className={`hero-fullscreen ${zoomClass}`}>
      <img
        src={currentSrc}
        alt={alt}
        className="hero-image"
        fetchpriority={imgFetchPriority}
        loading={imgLoading}
        decoding="async"
        onError={(e) => {
          const failedSrc = e?.currentTarget?.currentSrc || currentSrc;
          // eslint-disable-next-line no-console
          console.error('[Imagen] Error al cargar/decodificar', { src: failedSrc });
          if (!triedFallback) {
            // Intentar fallback automático: .avif -> .webp -> .jpg
            let next = null;
            if (failedSrc.endsWith('.avif')) next = failedSrc.replace(/\.avif($|\?)/, '.webp$1');
            else if (failedSrc.endsWith('.webp')) next = failedSrc.replace(/\.webp($|\?)/, '.jpg$1');
            if (next) {
              setTriedFallback(true);
              setCurrentSrc(next);
              return;
            }
          }
          setImgError(true);
        }}
      />

      {showRipple && (
        <DarkRipple
          onComplete={() => {
            if (completedRef.current) return;
            completedRef.current = true;
            if (typeof onIntroComplete === 'function') onIntroComplete();
          }}
        />
      )}

      {showReferencePoints && (
        <>
          <RefPoint variant="desktop" ariaLabel="Referencia desktop" />
          <RefPoint variant="mobile" ariaLabel="Referencia móvil" />
        </>
      )}

      {overlayText && (
        <div className="hero-overlay">
          <h1>{overlayText}</h1>
        </div>
      )}
      {children}
      {debugVariant && (
        <div className="hero-debug">{currentSrc.split('/').pop()}</div>
      )}
      {imgError && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            padding: '8px 12px',
            background: 'rgba(180,0,0,0.6)',
            color: '#fff',
            fontSize: 12,
          }}
          role="status"
          aria-live="polite"
        >
          No se pudo cargar la imagen hero. Verifica el archivo en public/assets.
        </div>
      )}
    </div>
  );
};

export default FacadeFullScreen;