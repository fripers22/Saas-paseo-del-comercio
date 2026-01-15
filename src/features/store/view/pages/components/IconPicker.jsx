import { IconSearch, IconChevronDown } from '@tabler/icons-react';
import { AVAILABLE_ICONS } from '../constants/icons';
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
  const filteredIcons = AVAILABLE_ICONS.filter(icon =>
    icon.name.toLowerCase().includes(searchIcon.toLowerCase()) ||
    icon.id.toLowerCase().includes(searchIcon.toLowerCase())
  );

  return (
    <div ref={iconPickerRef} className={styles["tag-icon-picker-wrapper"]}>
      <div 
        className={styles["icon-selector"]}
        onClick={() => {
          setShowIconPicker(!showIconPicker);
        }}
      >
        <div className={styles["icon-selector-content"]}>
          <tagIcon.component size={20} color={tagColor} />
          <span className={styles["icon-selector-text"]}>
            {tagIcon.name}
          </span>
        </div>
        <IconChevronDown size={16} className={styles["chevron-icon"]} />
      </div>
      
      {showIconPicker && (
        <div className={styles["icon-picker-popup"]}>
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