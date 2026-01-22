import { IconSearch, IconChevronDown } from '@tabler/icons-react';
import { useState, useEffect, useRef } from 'react';
import { AVAILABLE_ICONS } from '../../../../../shared/data/CreateStore/storeData';
import styles from './_tags.module.css'; 

export const IconPicker = ({
  tagIcon,
  tagColor,
  showIconPicker,
  setShowIconPicker,
  searchIcon,
  setSearchIcon,
  selectIcon,
  iconPickerRef
}) => {
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 });
  const selectorRef = useRef(null);
  
  const filteredIcons = AVAILABLE_ICONS.filter(icon =>
    icon.name.toLowerCase().includes(searchIcon.toLowerCase()) ||
    icon.id.toLowerCase().includes(searchIcon.toLowerCase())
  );

  const IconComponent = tagIcon.component;
  
  // Calcular posición del popup cuando se abre y actualizar en scroll
  useEffect(() => {
    if (!showIconPicker || !selectorRef.current) return;
    
    const updatePosition = () => {
      if (selectorRef.current) {
        const rect = selectorRef.current.getBoundingClientRect();
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
          // En móviles, usar posición centrada
          setPopupPosition({
            top: '50%',
            left: '50%'
          });
        } else {
          // En desktop, calcular posición relativa al selector
          setPopupPosition({
            top: rect.bottom + 8,
            left: rect.left
          });
        }
      }
    };
    
    // Calcular posición inicial
    updatePosition();
    
    // Actualizar posición cuando se hace scroll o resize
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [showIconPicker]);

  return (
    <div ref={iconPickerRef} className={styles["tag-icon-picker-wrapper"]}>
      <div 
        ref={selectorRef}
        className={styles["icon-selector"]}
        onClick={() => {
          setShowIconPicker(!showIconPicker);
        }}
      >
        <div className={styles["icon-selector-content"]}>
          <IconComponent size={20} color={tagColor} stroke={2} />
          <span className={styles["icon-selector-text"]}>
            {tagIcon.name}
          </span>
        </div>
        <IconChevronDown size={16} className={styles["chevron-icon"]} />
      </div>
      
      {showIconPicker && (
        <div 
          className={styles["icon-picker-popup"]}
          style={{
            top: typeof popupPosition.top === 'number' ? `${popupPosition.top}px` : popupPosition.top,
            left: typeof popupPosition.left === 'number' ? `${popupPosition.left}px` : popupPosition.left,
            transform: typeof popupPosition.top === 'string' ? 'translate(-50%, -50%)' : 'none'
          }}
        >
          <button 
            className={styles["close-popup-btn"]}
            onClick={(e) => {
              e.stopPropagation();
              setShowIconPicker(false);
            }}
          >
            ×
          </button>
          
          <div className={styles["icon-search-container"]}>
            <IconSearch size={18} className={styles["search-icon"]} />
            <input
              type="text"
              value={searchIcon}
              onChange={(e) => setSearchIcon(e.target.value)}
              placeholder="Buscar iconos..."
              className={styles["icon-search-input"]}
            />
          </div>
          
          <div className={styles["icon-count"]}>
            {filteredIcons.length} de {AVAILABLE_ICONS.length} iconos
          </div>
          
          <div className={styles["icons-grid"]}>
            {filteredIcons.map((icon) => {
              const IconComponent = icon.component;
              return (
                <div
                  key={icon.id}
                  className={`${styles["icon-item"]} ${tagIcon.id === icon.id ? styles["selected"] : ''}`}
                  onClick={() => selectIcon(icon)}
                  title={icon.name}
                >
                  <IconComponent size={22} color={tagColor} />
                  <span className={styles["icon-name"]}>{icon.name}</span>
                  
                  {tagIcon.id === icon.id && (
                    <div className={styles["selected-indicator"]} />
                  )}
                </div>
              );
            })}
          </div>
          
          {filteredIcons.length === 0 && (
            <div className={styles["no-icons-found"]}>
              <IconSearch size={24} />
              <p>No se encontraron iconos con "{searchIcon}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};