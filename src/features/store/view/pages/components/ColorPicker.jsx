import { IconChevronDown, IconCheck, IconX } from '@tabler/icons-react';
import { useState, useEffect, useRef } from 'react';
import { AVAILABLE_COLORS, DEFAULT_TAG_COLOR } from '../constants/colors';
import styles from './_tags.module.css'; 

export const ColorPicker = ({
  tagColor,
  setTagColor,
  showColorPicker,
  setShowColorPicker,
  colorPickerRef
}) => {
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 });
  const selectorRef = useRef(null);
  
  // Calcular posición del popup cuando se abre y actualizar en scroll
  useEffect(() => {
    if (!showColorPicker || !selectorRef.current) return;
    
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
  }, [showColorPicker]);
  
  return (
    <div ref={colorPickerRef} className={styles["tag-color-picker-wrapper"]}>
      <div 
        ref={selectorRef}
        className={styles["color-selector"]}
        onClick={() => setShowColorPicker(!showColorPicker)}
        title="Cambiar color del icono"
      >
        <div className={styles["color-selector-content"]}>
          <div 
            className={styles["color-preview"]} 
            style={{ backgroundColor: tagColor }} 
          />
          <span className={styles["color-selector-text"]}>Color</span>
        </div>
        <IconChevronDown size={16} className={styles["chevron-icon"]} />
      </div>
      
      {showColorPicker && (
        <div 
          className={styles["color-picker-popup"]}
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
              setShowColorPicker(false);
            }}
          >
            ×
          </button>
          
          <h4>Seleccionar color</h4>
          
          <div className={styles["color-grid"]}>
            {AVAILABLE_COLORS.map((color, index) => (
              <button
                key={`${index}-${color.value}`}
                type="button"
                className={`${styles["color-option"]} ${tagColor === color.value ? styles["selected"] : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setTagColor(color.value);
                  setShowColorPicker(false);
                }}
                title={color.name}
                style={{ backgroundColor: color.value }}
              >
                {tagColor === color.value && (
                  <IconCheck size={12} color="#FFFFFF" />
                )}
              </button>
            ))}
          </div>
          
          <div className={styles["custom-color-section"]}>
            <label>Color personalizado:</label>
            <div className={styles["custom-color-inputs"]}>
              <input
                type="color"
                value={tagColor}
                onChange={(e) => setTagColor(e.target.value)}
                className={styles["color-picker-input"]}
              />
              <input
                type="text"
                value={tagColor}
                onChange={(e) => setTagColor(e.target.value)}
                placeholder="#000000"
                className={styles["color-hex-input"]}
              />
            </div>
          </div>
          
          <button
            type="button"
            className={styles["reset-color-btn"]}
            onClick={() => {
              setTagColor(DEFAULT_TAG_COLOR);
              setShowColorPicker(false);
            }}
          >
            <IconX size={12} />
            Restablecer a negro
          </button>
        </div>
      )}
    </div>
  );
};