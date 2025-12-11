'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme debe usarse dentro de ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Obtener tema guardado del localStorage o usar 'light' por defecto
  // Evitar error de hidratación en Next.js con useState + useEffect
  const [theme, setTheme] = useState('light');
  const [mounted, setMounted] = useState(false);

  // Cargar tema desde localStorage solo en el cliente
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setMounted(true);
    const savedTheme = localStorage.getItem('app-theme');
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  // Aplicar el tema al documento y guardar en localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (mounted) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('app-theme', theme);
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

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export default ThemeContext;
