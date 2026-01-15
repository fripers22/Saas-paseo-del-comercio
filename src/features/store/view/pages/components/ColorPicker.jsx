import { IconChevronDown, IconCheck, IconX } from '@tabler/icons-react';
import { AVAILABLE_COLORS, DEFAULT_TAG_COLOR } from '../constants/colors';
import styles from './_tags.module.css'; 

export const ColorPicker = ({
  tagColor,
  setTagColor,
  showColorPicker,
  setShowColorPicker,
  colorPickerRef
}) => {
  return (
    <div ref={colorPickerRef} className={styles["tag-color-picker-wrapper"]}>
      <div 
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
        <div className={styles["color-picker-popup"]}>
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
            {AVAILABLE_COLORS.map((color) => (
              <button
                key={color.value}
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