import React, { useState, useRef, useEffect } from 'react';
import styles from './OrganizationActionsMenu.module.css';

/**
 * Componente: Menú de acciones de organización (3 puntos)
 * Versión móvil con dropdown para editar, eliminar o abandonar
 */
const OrganizationActionsMenu = ({
  isAnfitrion,
  onEdit,
  onDelete,
  onLeave,
  isDeleting,
  isLeaving
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleAction = (action) => {
    setIsOpen(false);
    action();
  };

  return (
    <div className={styles.menuContainer} ref={menuRef}>
      <button
        className={styles.menuButton}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Opciones de organización"
        aria-expanded={isOpen}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="5" r="1.5" fill="currentColor"/>
          <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
          <circle cx="12" cy="19" r="1.5" fill="currentColor"/>
        </svg>
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          {isAnfitrion ? (
            <>
              <button className={styles.dropdownItem} onClick={() => handleAction(onEdit)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Editar
              </button>
              
              <button 
                className={`${styles.dropdownItem} ${styles.danger}`} 
                onClick={() => handleAction(onDelete)} 
                disabled={isDeleting}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
                {isDeleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </>
          ) : (
            <button 
              className={`${styles.dropdownItem} ${styles.warning}`} 
              onClick={() => handleAction(onLeave)} 
              disabled={isLeaving}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              {isLeaving ? 'Abandonando...' : 'Abandonar'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default OrganizationActionsMenu;
