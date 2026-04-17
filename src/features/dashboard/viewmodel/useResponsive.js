import { useState, useEffect } from 'react';

/**
 * Hook personalizado para detección responsive
 * @returns {Object} Estado responsive con isMobile, isTablet, isDesktop y breakpoint actual
 */
export const useResponsive = () => {
  const [breakpoint, setBreakpoint] = useState({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    width: typeof window !== 'undefined' ? window.innerWidth : 1920
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setBreakpoint({
        isMobile: width <= 767,
        isTablet: width > 767 && width <= 1023,
        isDesktop: width >= 1024,
        width
      });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return breakpoint;
};
