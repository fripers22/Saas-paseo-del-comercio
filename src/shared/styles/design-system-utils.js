/* ============================================
   UTILIDADES DEL SISTEMA DE DISEÑO GTK - Para usar con Emotion
   ============================================
   
   Estos son mixins reutilizables para styled components de Emotion.
   Se importan en componentes y se usan como plantillas CSS.
   
   Ejemplo de uso:
   
   import styled from '@emotion/styled';
   import { gtkButtonPrimary } from '@/shared/styles/design-system-utils';
   
   const PrimaryButton = styled.button`
     ${gtkButtonPrimary}
     /* Estilos adicionales si son necesarios */
   `;
   
   ============================================ */

/**
 * Estilos para botón primario GTK
 * Usa el color acento GTK Blue (#3584e4)
 */
export const gtkButtonPrimary = `
  background-color: var(--btn-gtk-primary-bg);
  color: var(--btn-gtk-primary-text);
  border: none;
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-5);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-gtk-sm);
  
  &:hover {
    background-color: var(--btn-gtk-primary-hover);
    transform: translateY(-1px);
    box-shadow: var(--shadow-gtk-md);
  }
  
  &:active {
    background-color: var(--btn-gtk-primary-active);
    transform: translateY(0);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

/**
 * Estilos para botón secundario GTK
 * Borde con color GTK Blue, fondo transparente
 */
export const gtkButtonSecondary = `
  background-color: var(--btn-gtk-secondary-bg);
  color: var(--btn-gtk-secondary-text);
  border: 2px solid var(--btn-gtk-secondary-border);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-5);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: var(--btn-gtk-secondary-hover);
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    border-color: var(--color-text-muted);
    color: var(--color-text-muted);
  }
`;

/**
 * Estilos para input GTK
 * Con foco en color GTK Blue
 */
export const gtkInput = `
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-border-primary);
  border-radius: var(--radius-md);
  background-color: var(--input-bg);
  color: var(--input-text);
  font-size: var(--font-size-base);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: var(--input-focus-gtk-border);
    box-shadow: var(--input-focus-gtk-shadow);
  }
  
  &::placeholder {
    color: var(--input-placeholder);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

/**
 * Estilos para card GTK
 * Con hover y transiciones suaves
 */
export const gtkCard = `
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  box-shadow: var(--card-shadow);
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: var(--card-hover-shadow);
    border-color: var(--color-border-accent-gtk);
  }
`;

/**
 * Utilidad para crear botones de filtro de categoría
 * @param {Object} params - Parámetros para el estilo
 * @param {boolean} params.isSelected - Si el botón está seleccionado
 * @param {boolean} params.isDark - Si está en modo oscuro
 * @param {boolean} params.isMobile - Si es móvil
 */
export const gtkFilterCategoryButton = ({ isSelected, isDark, isMobile }) => `
  padding: ${isMobile ? 'var(--space-1) var(--space-2)' : 'var(--space-2) var(--space-3)'};
  height: ${isMobile ? '36px' : '44px'};
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${isSelected 
    ? 'var(--color-accent-primary)' 
    : isDark ? 'var(--bg-tertiary)' : 'var(--bg-secondary)'};
  color: ${isSelected 
    ? 'var(--text-inverse)' 
    : isDark ? 'var(--text-primary)' : 'var(--text-primary)'};
  border: 2px solid ${isSelected ? 'var(--color-accent-primary)' : isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)'};
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.25s ease;
  font-size: ${isMobile ? 'var(--font-size-xs)' : 'var(--font-size-sm)'};
  font-weight: ${isSelected ? 'var(--font-weight-bold)' : 'var(--font-weight-semibold)'};
  text-align: center;
  box-shadow: ${isSelected 
    ? '0 4px 12px rgba(53, 132, 228, 0.4)' 
    : isDark ? 'var(--shadow-gtk-sm)' : 'var(--shadow-gtk-sm)'};
  transform: ${isSelected ? 'scale(1.02)' : 'scale(1)'};
  letter-spacing: 0.3px;
  white-space: nowrap;
  
  &:hover {
    background-color: ${isSelected 
      ? 'var(--color-accent-primary-dark)' 
      : isDark ? 'var(--bg-secondary)' : 'var(--bg-primary)'};
    border-color: var(--color-accent-primary);
    transform: scale(1.05);
    box-shadow: ${isDark 
      ? '0 4px 12px rgba(0,0,0,0.4), 0 0 8px rgba(53, 132, 228, 0.2)' 
      : '0 4px 12px rgba(0,0,0,0.12), 0 0 8px rgba(53, 132, 228, 0.15)'};
  }
`;