import { useState, useEffect, useRef } from 'react';
import { AVAILABLE_ICONS, DEFAULT_TAG_COLOR } from './create-store.contract';

const LIMITS = {
  TAGS: { min: 0, max: 10, contentMax: 100 },
  DETAILS: { min: 0, max: 15, titleMax: 50, descMax: 500 }
};

/**
 * Hook que gestiona tags simples y detalles personalizados del producto.
 * Tags simples: etiquetas visuales con color e icono
 * Detalles personalizados: características adicionales tipo clave-valor
 */
export function useProductTags(initialProduct = null) {
  // Estados para tags simples
  const [simpleTags, setSimpleTags] = useState([]);
  const [newSimpleTagContent, setNewSimpleTagContent] = useState('');
  const [newSimpleTagColor, setNewSimpleTagColor] = useState(DEFAULT_TAG_COLOR);
  const [tagIcon, setTagIcon] = useState(AVAILABLE_ICONS[0]);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [searchIcon, setSearchIcon] = useState('');
  
  // Estados para detalles personalizados
  const [customDetails, setCustomDetails] = useState([]);
  const [newDetailTitle, setNewDetailTitle] = useState('');
  const [newDetailDescription, setNewDetailDescription] = useState('');
  const [nextDetailId, setNextDetailId] = useState(1);
  
  // Refs para cerrar pickers al hacer clic fuera
  const iconPickerRef = useRef(null);
  const colorPickerRef = useRef(null);

  // Pre-poblar tags y detalles en modo edición
  useEffect(() => {
    if (!initialProduct) return;

    // Pre-poblar tags
    const tags = initialProduct.tags || initialProduct.etiquetas || [];
    if (tags.length > 0) {
      const mappedTags = tags.map((tag, idx) => ({
        id: `tag_${idx}_${Date.now()}`,
        content: typeof tag === 'string' ? tag : (tag.content || tag.text || tag.nombre || tag.name || ''),
        color: tag.color || DEFAULT_TAG_COLOR,
        icon: tag.icon || tag.icono || AVAILABLE_ICONS[0]
      }));
      setSimpleTags(mappedTags);
    }

    // Pre-poblar detalles personalizados
    const details = initialProduct.customDetails || initialProduct.caracteristicas || initialProduct.detalles || [];
    if (details.length > 0) {
      const mappedDetails = details.map((detail, idx) => ({
        id: `detail_${idx}_${Date.now()}`,
        title: detail.title || detail.nombre || detail.name || '',
        description: detail.description || detail.valor || detail.descripcion || detail.value || '',
        iconType: detail.iconType || 'default'
      }));
      setCustomDetails(mappedDetails);
      setNextDetailId(details.length + 1);
    }
  }, [initialProduct]);

  // Cerrar popups al hacer clic fuera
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

  // Funciones para tags simples
  const addSimpleTag = (icon, setFieldErrors) => {
    if (simpleTags.length >= LIMITS.TAGS.max) {
      setFieldErrors(prev => ({
        ...prev,
        simpleTags: `Solo puedes agregar un máximo de ${LIMITS.TAGS.max} etiquetas informativas`
      }));
      return;
    }
    
    if (newSimpleTagContent.trim() === '') {
      setFieldErrors(prev => ({
        ...prev,
        simpleTags: 'El texto de la etiqueta no puede estar vacío'
      }));
      return;
    }
    
    if (newSimpleTagContent.trim().length > LIMITS.TAGS.contentMax) {
      setFieldErrors(prev => ({
        ...prev,
        simpleTags: `El texto de la etiqueta no puede superar ${LIMITS.TAGS.contentMax} caracteres`
      }));
      return;
    }
    
    const newTag = {
      id: `tag_${Date.now()}`,
      content: newSimpleTagContent.trim(),
      color: newSimpleTagColor,
      icon: icon
    };
    
    setSimpleTags([...simpleTags, newTag]);
    setNewSimpleTagContent('');
    setNewSimpleTagColor(DEFAULT_TAG_COLOR);
    setTagIcon(AVAILABLE_ICONS[0]);
    
    setFieldErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.simpleTags;
      return newErrors;
    });
  };

  const removeSimpleTag = (id) => {
    setSimpleTags(simpleTags.filter(tag => tag.id !== id));
  };
  
  const selectIcon = (icon) => {
    setTagIcon(icon);
    setShowIconPicker(false);
    setSearchIcon('');
  };

  // Funciones para detalles personalizados
  const getIconType = (title) => {
    const titleLower = title.toLowerCase();
    if (titleLower.includes('ingrediente') || titleLower.includes('material') || titleLower.includes('composición')) {
      return 'ingredients';
    } else if (titleLower.includes('entrega') || titleLower.includes('envío') || titleLower.includes('tiempo')) {
      return 'delivery';
    } else if (titleLower.includes('consejo') || titleLower.includes('tip') || titleLower.includes('recomendación')) {
      return 'tips';
    }
    return 'default';
  };

  const addCustomDetail = (setFieldErrors) => {
    if (customDetails.length >= LIMITS.DETAILS.max) {
      setFieldErrors(prev => ({
        ...prev,
        customDetails: `Solo puedes agregar un máximo de ${LIMITS.DETAILS.max} características personalizadas`
      }));
      return;
    }
    
    if (newDetailTitle.trim() === '') {
      setFieldErrors(prev => ({
        ...prev,
        detailTitle: 'El título de la característica no puede estar vacío'
      }));
      return;
    }
    
    if (newDetailTitle.trim().length > LIMITS.DETAILS.titleMax) {
      setFieldErrors(prev => ({
        ...prev,
        detailTitle: `El título no puede superar ${LIMITS.DETAILS.titleMax} caracteres`
      }));
      return;
    }
    
    if (newDetailDescription.trim() === '') {
      setFieldErrors(prev => ({
        ...prev,
        detailDescription: 'La descripción de la característica no puede estar vacía'
      }));
      return;
    }
    
    if (newDetailDescription.trim().length > LIMITS.DETAILS.descMax) {
      setFieldErrors(prev => ({
        ...prev,
        detailDescription: `La descripción no puede superar ${LIMITS.DETAILS.descMax} caracteres`
      }));
      return;
    }
    
    const newDetail = {
      id: `detail_${nextDetailId}`,
      title: newDetailTitle.trim(),
      description: newDetailDescription.trim(),
      iconType: getIconType(newDetailTitle)
    };
    
    setCustomDetails([...customDetails, newDetail]);
    setNewDetailTitle('');
    setNewDetailDescription('');
    setNextDetailId(prev => prev + 1);
    
    setFieldErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.customDetails;
      delete newErrors.detailTitle;
      delete newErrors.detailDescription;
      return newErrors;
    });
  };

  const removeCustomDetail = (id) => {
    setCustomDetails(customDetails.filter(detail => detail.id !== id));
  };

  const updateCustomDetailTitle = (id, newTitle) => {
    setCustomDetails(customDetails.map(detail => 
      detail.id === id ? { 
        ...detail, 
        title: newTitle,
        iconType: getIconType(newTitle)
      } : detail
    ));
  };

  const updateCustomDetailDescription = (id, newDescription) => {
    setCustomDetails(customDetails.map(detail => 
      detail.id === id ? { ...detail, description: newDescription } : detail
    ));
  };

  return {
    // Tags simples
    simpleTags,
    setSimpleTags,
    newSimpleTagContent,
    setNewSimpleTagContent,
    newSimpleTagColor,
    setNewSimpleTagColor,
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
    addSimpleTag,
    removeSimpleTag,
    selectIcon,
    
    // Detalles personalizados
    customDetails,
    setCustomDetails,
    newDetailTitle,
    setNewDetailTitle,
    newDetailDescription,
    setNewDetailDescription,
    nextDetailId,
    setNextDetailId,
    addCustomDetail,
    removeCustomDetail,
    updateCustomDetailTitle,
    updateCustomDetailDescription,
    getIconType
  };
}
