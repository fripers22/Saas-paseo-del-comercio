import React from 'react';
import style from './SimpleTagsSection.module.css';

const SimpleTagsSection = ({
  simpleTags,
  newSimpleTagContent,
  setNewSimpleTagContent,
  addSimpleTag,
  removeSimpleTag
}) => {
  return (
    <div className={style.section}>
      <h3> Etiquetas Informativas</h3>
      
      <div className={style.tagInputGroup}>
        <input
          type="text"
          value={newSimpleTagContent}
          onChange={(e) => setNewSimpleTagContent(e.target.value)}
          placeholder="Ej: Envío gratuito, Cambios en 30 días, Productos artesanales..."
          maxLength={100}
          className={style.tagInput}
        />
        <button 
          type="button" 
          onClick={addSimpleTag}
          className={style.btnAddTag}
        >
          ➕ Agregar
        </button>
      </div>
      <small className={style.formHelp}>
        Agrega información adicional que quieras destacar sobre tu producto
      </small>
      
      {simpleTags.length > 0 && (
        <div className={style.tagsGrid}>
          {simpleTags.map(tag => (
            <div key={tag.id} className={style.tagItem}>
              <span className={style.tagContent}>{tag.content}</span>
              <button 
                type="button" 
                onClick={() => removeSimpleTag(tag.id)}
                className={style.btnRemoveTag}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SimpleTagsSection;