'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const HeaderThemeContext = createContext();

export const useHeaderTheme = () => {
  const context = useContext(HeaderThemeContext);
  if (!context) {
    throw new Error('useHeaderTheme debe usarse dentro de HeaderThemeProvider');
  }
  return context;
};

export const HeaderThemeProvider = ({ children }) => {
  // Obtener tema guardado del localStorage o usar 'light' por defecto
  // Este tema ES INDEPENDIENTE del tema global - solo afecta el header en home
  const [theme, setTheme] = useState('light');
  const [mounted, setMounted] = useState(false);

  // Cargar tema desde localStorage solo en el cliente
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setMounted(true);
    // Usar una clave diferente para el tema del header
    const savedTheme = localStorage.getItem('header-theme');
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  // Guardar en localStorage cuando cambia el tema y aplicar al documento
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (mounted) {
      localStorage.setItem('header-theme', theme);
      // Aplicar data-theme al documento para que funcionen los selectores CSS [data-theme="dark"]
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme, mounted]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const value = {
    theme,
    toggleTheme,
    isDark: theme === 'dark',
  };

  return <HeaderThemeContext.Provider value={value}>{children}</HeaderThemeContext.Provider>;
};

export default HeaderThemeContext;
