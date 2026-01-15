import { IconSearch, IconChevronDown } from '@tabler/icons-react';
import { AVAILABLE_ICONS } from '../constants/icons';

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
    <div ref={iconPickerRef} className="tag-icon-picker-wrapper">
      <div 
        className="icon-selector"
        onClick={() => {
          setShowIconPicker(!showIconPicker);
        }}
      >
        <div className="icon-selector-content">
          <tagIcon.component size={20} color={tagColor} />
          <span className="icon-selector-text">
            {tagIcon.name}
          </span>
        </div>
        <IconChevronDown size={16} className="chevron-icon" />
      </div>
      
      {showIconPicker && (
        <div className="icon-picker-popup">
          <button 
            className="close-popup-btn"
            onClick={(e) => {
              e.stopPropagation();
              setShowIconPicker(false);
            }}
          >
            ×
          </button>
          
          <div className="icon-search-container">
            <IconSearch size={18} className="search-icon" />
            <input
              type="text"
              value={searchIcon}
              onChange={(e) => setSearchIcon(e.target.value)}
              placeholder="Buscar iconos..."
              className="icon-search-input"
            />
          </div>
          
          <div className="icon-count">
            {filteredIcons.length} de {AVAILABLE_ICONS.length} iconos
          </div>
          
          <div className="icons-grid">
            {filteredIcons.map((icon) => {
              const IconComponent = icon.component;
              return (
                <div
                  key={icon.id}
                  className={`icon-item ${tagIcon.id === icon.id ? 'selected' : ''}`}
                  onClick={() => selectIcon(icon)}
                  title={icon.name}
                >
                  <IconComponent size={22} color={tagColor} />
                  <span className="icon-name">{icon.name}</span>
                  
                  {tagIcon.id === icon.id && (
                    <div className="selected-indicator" />
                  )}
                </div>
              );
            })}
          </div>
          
          {filteredIcons.length === 0 && (
            <div className="no-icons-found">
              <IconSearch size={24} />
              <p>No se encontraron iconos con "{searchIcon}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};