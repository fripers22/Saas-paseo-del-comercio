'use client';

import { useTheme } from './ThemeContext';
import { useHeaderTheme } from './HeaderThemeContext';

/**
 * Hook que intenta usar HeaderThemeContext si está disponible,
 * sino fallback a ThemeContext
 * Permite que el Header tenga tema independiente en home,
 * pero comparta tema global en otras páginas
 */
export const useFlexibleTheme = () => {
  try {
    // Intentar usar HeaderThemeContext (solo disponible si está envuelto por HeaderThemeProvider)
    return useHeaderTheme();
  } catch {
    // Fallback a ThemeContext para otras páginas
    return useTheme();
  }
};
