'use client';

import { useTheme } from './ThemeContext';

/**
 * Hook que usa ThemeContext
 * Proporciona tema consistente en toda la aplicación
 */
export const useFlexibleTheme = () => {
  return useTheme();
};
