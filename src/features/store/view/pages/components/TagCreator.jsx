import { IconPlus } from '@tabler/icons-react';
import { IconPicker } from './IconPicker';  
import { ColorPicker } from './ColorPicker';  
import { AVAILABLE_ICONS } from '@/features/store/viewmodel/create-store.contract';
import styles from './_tags.module.css'; 

export const TagCreator = ({
  tagText = '',
  setTagText = () => {},
  tagIcon = AVAILABLE_ICONS[0],
  tagColor = '#000000',
  setTagColor = () => {},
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
          setTagColor={setTagColor}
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