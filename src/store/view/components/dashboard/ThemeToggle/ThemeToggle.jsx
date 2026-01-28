'use client';

import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

const ThemeToggle = ({ className = '' }) => {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Evitar hydration mismatch
  useEffect(() => {
    setMounted(true);
    
    // Detectar preferencia del sistema
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Leer preferencia guardada o usar sistema
    const savedTheme = localStorage.getItem('dashboard-theme');
    const shouldBeDark = savedTheme ? savedTheme === 'dark' : systemPrefersDark;
    
    setIsDark(shouldBeDark);
    updateTheme(shouldBeDark);
  }, []);

  // Escuchar cambios en preferencias del sistema
  useEffect(() => {
    if (!mounted) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      if (!localStorage.getItem('dashboard-theme')) {
        setIsDark(e.matches);
        updateTheme(e.matches);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [mounted]);

  const updateTheme = (dark) => {
    const root = document.documentElement;
    if (dark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
  };

  const toggleTheme = () => {
    if (!mounted) return;
    
    const newTheme = !isDark;
    setIsDark(newTheme);
    updateTheme(newTheme);
    
    // Guardar preferencia del usuario
    localStorage.setItem('dashboard-theme', newTheme ? 'dark' : 'light');
  };

  // Evitar renderizar hasta que esté montado
  if (!mounted) {
    return (
      <button className={`theme-toggle-skeleton ${className}`} disabled>
        <div className="w-5 h-5" />
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={`theme-toggle ${isDark ? 'dark' : 'light'} ${className}`}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Modo claro' : 'Modo oscuro'}
    >
      {isDark ? (
        <Sun className="theme-toggle-icon" />
      ) : (
        <Moon className="theme-toggle-icon" />
      )}
    </button>
  );
};

export default ThemeToggle;