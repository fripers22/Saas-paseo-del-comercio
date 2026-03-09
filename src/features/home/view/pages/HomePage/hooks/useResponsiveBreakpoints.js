import { useCallback } from "react";

/**
 * useResponsiveBreakpoints Hook
 * 
 * Expande la detección responsiva para incluir funciones de cálculo
 * de tamaños dinámicos basados en breakpoints específicos.
 * 
 * Elimina ternarios anidados del tipo:
 *   is375x667 ? "63px" : (is390x844 ? "69px" : (is360x740 ? "72px" : ...))
 * 
 * Se usa dentro del hook useResponsiveDetection existente o como hook independiente.
 */
const useResponsiveBreakpoints = ({
  is375x667,
  is390x844,
  is360x740,
  is412x915,
}) => {
  /**
   * Calcula tamaño responsive para elementos (padding, margin, width, etc.)
   * @param {Object} sizes - Objeto con tamaños para cada breakpoint
   * @returns {string} Tamaño CSS válido
   */
  const getResponsiveSize = useCallback(
    (sizes) => {
      const { xs375, xs390, xs360, xs412, default: defaultSize } = sizes;

      if (is375x667) return xs375;
      if (is390x844) return xs390;
      if (is360x740) return xs360;
      if (is412x915) return xs412;
      return defaultSize;
    },
    [is375x667, is390x844, is360x740, is412x915]
  );

  /**
   * Calcula tamaño de fuente responsive
   * @param {Object} sizes - Objeto con tamaños de font para cada breakpoint
   * @returns {string} Tamaño CSS válido (e.g., "14px")
   */
  const getResponsiveFontSize = useCallback(
    (sizes) => {
      const { xs375, xs390, xs360, xs412, default: defaultSize } = sizes;

      if (is375x667) return xs375;
      if (is390x844) return xs390;
      if (is360x740) return xs360;
      if (is412x915) return xs412;
      return defaultSize;
    },
    [is375x667, is390x844, is360x740, is412x915]
  );

  /**
   * Calcula tamaño de botón responsive
   * @param {Object} sizes - Objeto con tamaños para cada breakpoint
   * @returns {string} Tamaño CSS válido (e.g., "63px")
   */
  const getResponsiveButtonSize = useCallback(
    (sizes) => {
      const { xs375, xs390, xs360, xs412, default: defaultSize } = sizes;

      if (is375x667) return xs375;
      if (is390x844) return xs390;
      if (is360x740) return xs360;
      if (is412x915) return xs412;
      return defaultSize;
    },
    [is375x667, is390x844, is360x740, is412x915]
  );

  /**
   * Calcula espaciado responsive
   * @param {Object} sizes - Objeto con espaciados para cada breakpoint
   * @returns {string} Valor CSS válido (e.g., "20px")
   */
  const getResponsiveSpacing = useCallback(
    (sizes) => {
      const { xs375, xs390, xs360, xs412, default: defaultSize } = sizes;

      if (is375x667) return xs375;
      if (is390x844) return xs390;
      if (is360x740) return xs360;
      if (is412x915) return xs412;
      return defaultSize;
    },
    [is375x667, is390x844, is360x740, is412x915]
  );

  // Preset de tamaños comunes para botones de piso
  const getFloorButtonSize = useCallback(() => {
    return getResponsiveButtonSize({
      xs375: "63px",
      xs390: "69px",
      xs360: "72px",
      xs412: "81px",
      default: "90px",
    });
  }, [getResponsiveButtonSize]);

  // Preset de posición bottom para botones móviles
  const getMobileButtonsBottom = useCallback(() => {
    return is412x915 ? "95px" : "80px";
  }, [is412x915]);

  // Preset de tamaños de iconos
  const getResponsiveIconSize = useCallback(
    (sizes) => {
      const { xs375, xs390, xs360, xs412, default: defaultSize } = sizes;

      if (is375x667) return parseInt(xs375);
      if (is390x844) return parseInt(xs390);
      if (is360x740) return parseInt(xs360);
      if (is412x915) return parseInt(xs412);
      return parseInt(defaultSize);
    },
    [is375x667, is390x844, is360x740, is412x915]
  );

  return {
    getResponsiveSize,
    getResponsiveFontSize,
    getResponsiveButtonSize,
    getResponsiveSpacing,
    getResponsiveIconSize,
    getFloorButtonSize,
    getMobileButtonsBottom,
  };
};

export default useResponsiveBreakpoints;
