// TagCreator.jsx - VERSIÓN CORREGIDA CON CSS MODULES
import { IconPlus } from '@tabler/icons-react';
import { IconPicker } from './IconPicker';  
import { ColorPicker } from './ColorPicker';  
import { AVAILABLE_ICONS } from '../constants/icons';
import styles from './_tags.module.css'; 

export const TagCreator = ({
  tagText = '',
  setTagText = () => {},
  tagIcon = AVAILABLE_ICONS[0],
  tagColor = '#000000',
  setTagColor,  // ← ¡SIN valor por defecto aquí!
  showIconPicker = false,
  setShowIconPicker = () => {},
  showColorPicker = false,
  setShowColorPicker = () => {},
  searchIcon = '',
  setSearchIcon = () => {},
  iconPickerRef = { current: null },
  colorPickerRef = { current: null },
  selectIcon = () => {},
  addTag = () => {}
}) => {
  
  // DEBUG: Verifica qué llega
  console.log('🔍 TagCreator - setTagColor recibida:', typeof setTagColor);
  console.log('🔍 TagCreator - tagColor actual:', tagColor);
  
  // Función SEGURA que maneja si setTagColor no llega
  const safeSetTagColor = setTagColor || ((newColor) => {
    console.error('❌ setTagColor no proporcionada. Color intentado:', newColor);
    // Podrías usar estado local aquí si es necesario
  });
  
  return (
    <div className={styles["tag-creator"]}>
      <div className={styles["tag-selectors-container"]}>
        <IconPicker
          tagIcon={tagIcon}
          tagColor={tagColor}
          showIconPicker={showIconPicker}
          setShowIconPicker={setShowIconPicker}
          searchIcon={searchIcon}
          setSearchIcon={setSearchIcon}
          selectIcon={selectIcon}
          iconPickerRef={iconPickerRef}
        />

        <ColorPicker
          tagColor={tagColor}
          setTagColor={safeSetTagColor}  // ← Usa la función SEGURA
          showColorPicker={showColorPicker}
          setShowColorPicker={setShowColorPicker}
          colorPickerRef={colorPickerRef}
        />
      </div>
      
      <div className={styles["tag-text-input"]}>
        <input
          type="text"
          value={tagText}
          onChange={(e) => setTagText(e.target.value)}
          placeholder="Ej: Envío gratuito, Cambios en 30 días, Productos artesanales..."
          maxLength={100}
          className={styles["tag-input"]}
          onKeyPress={(e) => e.key === 'Enter' && addTag()}
        />
      </div>
      
      <button 
        type="button" 
        className={styles["btn-add-tag"]}
        onClick={addTag}
      >
        <IconPlus size={18} />
        Agregar
      </button>
    </div>
  );
};