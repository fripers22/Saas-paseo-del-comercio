import React, { useState, useRef, useEffect } from 'react';
import * as TablerIcons from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreActionsMenu.module.css';

export default function StoreActionsMenu({ storeId, onDelete, isDeleting }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  const handleEdit = () => {
    setIsOpen(false);
    window.location.href = `/crear-tienda?edit=true&storeId=${storeId}`;
  };

  const handleDelete = () => {
    setIsOpen(false);
    onDelete();
  };

  return (
    <div className={styles.menuContainer} ref={menuRef}>
      <button
        className={`${styles.menuButton} ${isDarkMode ? styles.dark : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Opciones de tienda"
        aria-expanded={isOpen}
        title="Más opciones"
      >
        <TablerIcons.IconDots size={24} />
      </button>

      {isOpen && (
        <div className={`${styles.dropdown} ${isDarkMode ? styles.dark : ''}`}>
          <button
            className={styles.menuItem}
            onClick={handleEdit}
            disabled={isDeleting}
          >
            <TablerIcons.IconEdit size={20} />
            <span>Editar tienda</span>
          </button>

          <div className={styles.divider} />

          <button
            className={`${styles.menuItem} ${styles.danger}`}
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <TablerIcons.IconTrash size={20} />
            <span>Eliminar tienda</span>
          </button>
        </div>
      )}
    </div>
  );
}
