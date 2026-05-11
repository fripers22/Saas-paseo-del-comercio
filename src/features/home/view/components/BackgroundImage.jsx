/**
 * BackgroundImage Component
 * 
 * Componente optimizado para mostrar imagen de fondo del home
 * con soporte para múltiples formatos (AVIF → WebP → PNG fallback)
 * 
 * Características:
 * - <picture> con progressive enhancement
 * - Precarga en IntroductionView garantiza que ya está lista
 * - fetchPriority="high" para LCP
 * - Filtro de brillo según tema
 */

'use client';

export default function BackgroundImage({ isMobile = false, isDark = false }) {
  const basePathDesktop = '/assets/ImagesBackgroundHome/interior-desktop';
  const basePathMobile = '/assets/ImagesBackgroundHome/interior-mobile';
  const basePath = isMobile ? basePathMobile : basePathDesktop;
  
  // Fallback PNG (solo si AVIF y WebP fallan)
  const fallbackPng = isMobile 
    ? '/assets/ImagesBackgroundHome/interior-mobile.png'
    : '/assets/ImagesBackgroundHome/interior.png';
  
  return (
    <div 
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0
      }}
      aria-hidden="true"
    >
      <picture>
        {/* AVIF - Mejor compresión (416 KB desktop / 163 KB mobile) */}
        <source 
          srcSet={`${basePath}.avif?v=1`} 
          type="image/avif" 
        />
        {/* WebP - Fallback (495 KB desktop / 186 KB mobile) */}
        <source 
          srcSet={`${basePath}.webp?v=1`} 
          type="image/webp" 
        />
        {/* PNG - Fallback final (14.7 MB desktop / 14.8 MB mobile) */}
        <img 
          src={fallbackPng}
          alt="Fondo del centro comercial"
          loading="eager"
          fetchPriority="high"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            filter: isDark ? 'brightness(0.7)' : 'brightness(1)',
            transition: 'filter 0.3s ease'
          }}
        />
      </picture>
    </div>
  );
}
