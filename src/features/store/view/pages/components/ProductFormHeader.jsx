// ProductFormHeader.jsx
import React from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import { IconSun, IconMoon } from '@tabler/icons-react';
import styles from './ProductFormHeader.module.css'; // Importa los estilos

const ProductFormHeader = ({ onFillExample, onClearForm }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <div className={styles.header}> {/* Usa styles.header */}
      <div className={styles.themeToggleContainer}> 
        <button 
          type="button" 
          className={styles.themeToggleBtn} 
          onClick={toggleTheme}
          title="Cambiar tema claro/oscuro"
          aria-label="Cambiar tema"
        >
          {isDark ? (
            <>
              <IconSun size={20} className={styles.themeIcon} /> 
              <span className={styles.themeText}>Claro</span> 
            </>
          ) : (
            <>
              <IconMoon size={20} className={styles.themeIcon} />
              <span className={styles.themeText}>Oscuro</span>
            </>
          )}
        </button>
      </div>
      
      <h1>Crear Nuevo Producto</h1>
      <p>Agrega productos a tu tienda virtual</p>
      
      <div className={styles.headerActions}> 
        <button 
          type="button" 
          onClick={onFillExample}
          className={`${styles.btnHeader} ${styles.btnExample}`} 
        >
          📋 Ver Ejemplo
        </button>
        <button 
          type="button" 
          onClick={onClearForm}
          className={`${styles.btnHeader} ${styles.btnClear}`}
        >
          🗑️ Limpiar
        </button>
      </div>
    </div>
  );
};

export default ProductFormHeader;