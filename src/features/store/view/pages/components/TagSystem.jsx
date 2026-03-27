import { IconTag } from '@tabler/icons-react';
import { TagCreator } from './TagCreator';
import { TagsList } from './TagsList';
import styles from './_tags.module.css';

export const TagSystem = (props) => {
  const {
    flat = false,
    tags,
    tagText,
    setTagText,
    tagIcon,
    tagColor,
    setTagColor,
    showIconPicker,
    setShowIconPicker,
    showColorPicker,
    setShowColorPicker,
    searchIcon,
    setSearchIcon,
    iconPickerRef,
    colorPickerRef,
    selectIcon,
    addTag,
    removeTag,
  } = props;

  return (
    <div className={`${styles["tags-section"]} ${flat ? styles["flat-section"] : ''}`}>
      <h3 className={styles["section-title-with-icon"]}>
        <span className={styles['title-content']}>
          <IconTag size={22} />
          <span>Etiquetas</span>
        </span>
      </h3>
      
      {(showIconPicker || showColorPicker) && (
        <div 
          className={styles["popup-overlay"]}
          onClick={() => {
            setShowIconPicker(false);
            setShowColorPicker(false);
          }}
        />
      )}
      
      <TagCreator
        tagText={tagText}
        setTagText={setTagText}
        tagIcon={tagIcon}
        tagColor={tagColor}
        setTagColor={setTagColor}
        showIconPicker={showIconPicker}
        setShowIconPicker={setShowIconPicker}
        showColorPicker={showColorPicker}
        setShowColorPicker={setShowColorPicker}
        searchIcon={searchIcon}
        setSearchIcon={setSearchIcon}
        iconPickerRef={iconPickerRef}
        colorPickerRef={colorPickerRef}
        selectIcon={selectIcon}
        addTag={addTag}
      />
      
      <small className={styles["form-help"]}>
        Crea etiquetas informativas con iconos. Puedes cambiar el color del icono.
      </small>
      
      {tags.length > 0 && (
        <TagsList
          tags={tags}
          removeTag={removeTag}
        />
      )}
    </div>
  );
};