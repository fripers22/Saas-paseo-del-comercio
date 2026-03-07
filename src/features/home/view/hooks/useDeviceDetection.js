/**
 * useDeviceDetection.js
 * 
 * Hook para detectar tipo de dispositivo (móvil o desktop)
 * Reutiliza la lógica existente de HomePage.jsx (línea 244)
 * Breakpoint: 768px (mismo que el home)
 */

import { useState, useEffect } from 'react';
import { MOBILE_BREAKPOINT } from '../config/introConfig';

/**
 * Hook que detecta si el dispositivo es móvil basándose en el ancho de viewport
 * 
 * @returns {Object} - { isMobile: boolean, isLoading: boolean }
 */
export const useDeviceDetection = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Función para verificar si es móvil (< 768px)
    const checkDevice = () => {
      const width = window.innerWidth;
      const mobile = width < MOBILE_BREAKPOINT;
      
      setIsMobile(mobile);
      setIsLoading(false);
      
      // Log para debugging (solo en desarrollo)
      if (process.env.NODE_ENV === 'development') {
        console.log(`[DeviceDetection] Width: ${width}px, isMobile: ${mobile}`);
      }
    };

    // Verificar inmediatamente al montar
    checkDevice();

    // Escuchar cambios de tamaño de ventana
    window.addEventListener('resize', checkDevice);

    // Cleanup: remover listener al desmontar
    return () => {
      window.removeEventListener('resize', checkDevice);
    };
  }, []);

  return {
    isMobile,
    isLoading,
  };
};

export default useDeviceDetection;
