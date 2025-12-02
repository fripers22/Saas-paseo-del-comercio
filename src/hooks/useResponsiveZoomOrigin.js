import { useEffect } from 'react';

// Hook que sincroniza variables CSS para el origen del zoom
// según las variables declaradas en el contenedor y el breakpoint.
export default function useResponsiveZoomOrigin(containerRef) {
  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    // No fuerza valores; usa los ya definidos en CSS (--ref-desktop-*, --ref-mobile-*)
    // Este hook existe para futuras extensiones (p.ej. lectura dinámica o sync con estado).
    // Por ahora asegura que el elemento esté presente.
  }, [containerRef]);
}
