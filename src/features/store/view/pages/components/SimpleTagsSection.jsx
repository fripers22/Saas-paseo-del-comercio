import React from 'react';
import { IconTag } from '@tabler/icons-react';
import { TagCreator } from './TagCreator';
import { TagsList } from './TagsList';
import styles from './_tags.module.css';

const SimpleTagsSection = ({
  simpleTags,
  newSimpleTagContent,
  setNewSimpleTagContent,
  newSimpleTagColor,
  setNewSimpleTagColor,
  addSimpleTag,
  removeSimpleTag,
  LIMITS,
  tagIcon,
  setTagIcon,
  showIconPicker,
  setShowIconPicker,
  showColorPicker,
  setShowColorPicker,
  searchIcon,
  setSearchIcon,
  iconPickerRef,
  colorPickerRef,
  selectIcon
}) => {
  return (
    <div className={styles["tags-section"]}>
      <h3 className={styles["section-title-with-icon"]}>
        <IconTag size={22} />
        Etiquetas Informativas ({simpleTags.length}/{LIMITS?.TAGS?.max || 10})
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
        tagText={newSimpleTagContent}
        setTagText={setNewSimpleTagContent}
        tagIcon={tagIcon}
        tagColor={newSimpleTagColor}
        setTagColor={setNewSimpleTagColor}
        showIconPicker={showIconPicker}
        setShowIconPicker={setShowIconPicker}
        showColorPicker={showColorPicker}
        setShowColorPicker={setShowColorPicker}
        searchIcon={searchIcon}
        setSearchIcon={setSearchIcon}
        iconPickerRef={iconPickerRef}
        colorPickerRef={colorPickerRef}
        selectIcon={selectIcon}
        addTag={() => addSimpleTag(tagIcon)}
      />
      
      <small className={styles["form-help"]}>
        {newSimpleTagContent.length}/{LIMITS?.TAGS?.contentMax || 100} caracteres • Crea etiquetas informativas con iconos. Puedes cambiar el color del icono.
      </small>
      
      {simpleTags.length > 0 && (
        <div className={styles["tags-list"]}>
          <div className={styles["tags-container"]}>
            {simpleTags.map(tag => {
              const IconComponent = tag.icon?.component;
              return (
                <div key={tag.id} className={styles["tag-item"]}>
                  {IconComponent && (
                    <IconComponent size={18} color={tag.color} />
                  )}
                  <span className={styles["tag-text"]}>{tag.content}</span>
                  
                  <button 
                    type="button" 
                    className={styles["btn-remove-tag"]}
                    onClick={() => removeSimpleTag(tag.id)}
                    title="Eliminar etiqueta"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleTagsSection;