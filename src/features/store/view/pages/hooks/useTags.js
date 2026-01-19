import { useState, useRef, useEffect } from 'react';
import { AVAILABLE_ICONS, DEFAULT_TAG_COLOR } from '../../../../../shared/data/CreateStore/storeData';

export const useTags = () => {
  const [tagIcon, setTagIcon] = useState(AVAILABLE_ICONS[0]);
  const [tagText, setTagText] = useState('');
  const [tagColor, setTagColor] = useState(DEFAULT_TAG_COLOR);
  const [tags, setTags] = useState([]);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [searchIcon, setSearchIcon] = useState('');

  const iconPickerRef = useRef(null);
  const colorPickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (iconPickerRef.current && !iconPickerRef.current.contains(event.target)) {
        setShowIconPicker(false);
      }
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target)) {
        setShowColorPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addTag = () => {
    if (tagText.trim() === '') return;
    
    // Límite de 10 etiquetas
    if (tags.length >= 10) {
      alert('⚠️ Has alcanzado el límite máximo de 10 etiquetas');
      return;
    }

    const newTag = {
      id: Date.now(),
      icon: tagIcon,
      text: tagText.trim(),
      color: tagColor,
      iconDefaultColor: tagIcon.defaultColor
    };

    setTags([...tags, newTag]);
    setTagText('');
    setTagIcon(AVAILABLE_ICONS[0]);
    setTagColor(DEFAULT_TAG_COLOR);
  };

  const removeTag = (id) => {
    setTags(tags.filter(tag => tag.id !== id));
  };

  const updateTagColor = (id, newColor) => {
    if (newColor && /^#[0-9A-F]{6}$/i.test(newColor)) {
      const updatedTags = tags.map(tag => 
        tag.id === id ? { ...tag, color: newColor } : tag
      );
      setTags(updatedTags);
    }
  };

  const selectIcon = (icon) => {
    setTagIcon(icon);
    setShowIconPicker(false);
    setSearchIcon('');
  };

  return {
    tags,
    setTags,
    tagText,
    setTagText,
    tagIcon,
    setTagIcon,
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
    addTag,
    removeTag,
    updateTagColor,
    selectIcon
  };
};