/**
 * Hook para configurar el viewport meta tag
 */
import { useEffect } from "react";

export const useViewportMeta = () => {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Agregar meta viewport dinámicamente solo cuando Home está montado
    let viewportMeta = document.querySelector('meta[name="viewport"]');
    const isNewViewport = !viewportMeta;
    
    if (isNewViewport) {
      viewportMeta = document.createElement('meta');
      viewportMeta.name = 'viewport';
      document.head.appendChild(viewportMeta);
    }
    
    // Guardar valor anterior para restaurar al desmontar
    const previousContent = viewportMeta.content;
    
    // Configurar viewport optimizado para Home
    viewportMeta.content = 'width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover';

    // Cleanup: restaurar viewport original al salir del Home
    return () => {
      if (isNewViewport && viewportMeta.parentNode) {
        viewportMeta.parentNode.removeChild(viewportMeta);
      } else if (previousContent) {
        viewportMeta.content = previousContent;
      }
    };
  }, []);
};
