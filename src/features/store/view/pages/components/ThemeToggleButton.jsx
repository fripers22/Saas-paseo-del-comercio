import { IconSun, IconMoon } from '@tabler/icons-react';
import styles from './_theme-toggle.module.css';

export const ThemeToggleButton = ({ isDark, toggleTheme }) => {
  return (
    <button 
      type="button" 
      className={styles["theme-toggle-btn"]}
      onClick={toggleTheme}
      title="Cambiar tema claro/oscuro"
      aria-label="Cambiar tema"
    >
      {isDark ? (
        <>
          <IconSun size={20} className={styles["theme-icon"]} />
          <span className={styles["theme-text"]}>Modo Claro</span>
        </>
      ) : (
        <>
          <IconMoon size={20} className={styles["theme-icon"]} />
          <span className={styles["theme-text"]}>Modo Oscuro</span>
        </>
      )}
    </button>
  );
};