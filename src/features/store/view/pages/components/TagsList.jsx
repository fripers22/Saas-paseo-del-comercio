import { IconBrush, IconX, IconInfoCircle } from '@tabler/icons-react';
import styles from './_tags.module.css'; 

export const TagsList = ({ tags, removeTag, updateTagColor }) => {
  return (
    <div className={styles["tags-list"]}>
      <div className={styles["tags-container"]}>
        {tags.map(tag => {
          const IconComponent = tag.icon.component;
          return (
            <div key={tag.id} className={styles["tag-item"]}>
              <IconComponent size={18} color={tag.color} />
              <span className={styles["tag-text"]}>{tag.text}</span>
              
              <button 
                type="button" 
                className={styles["btn-edit-color"]}
                onClick={() => {
                  const newColor = prompt('Ingresa un nuevo color en hexadecimal (#RRGGBB):', tag.color);
                  if (newColor && /^#[0-9A-F]{6}$/i.test(newColor)) {
                    updateTagColor(tag.id, newColor);
                  } else if (newColor) {
                    alert('Por favor ingresa un color válido en formato hexadecimal (#RRGGBB)');
                  }
                }}
                title="Cambiar color"
              >
                <IconBrush size={14} />
              </button>
              
              <button 
                type="button" 
                className={styles["btn-remove-tag"]}
                onClick={() => removeTag(tag.id)}
                title="Eliminar etiqueta"
              >
                <IconX size={14} />
              </button>
            </div>
          );
        })}
      </div>
      
      {tags.length > 0 && (
        <div className={styles["tags-info"]}>
          <IconInfoCircle size={14} />
          <span>Las etiquetas se mostrarán en la página de tu tienda</span>
        </div>
      )}
    </div>
  );
};