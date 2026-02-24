import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import {
  productStatusOptions,
  initialProductData,
  exampleProductData,
  exampleSimpleTags,
  exampleCustomDetails
} from '../../../../../shared/data/CreateProduct/productData';
import { AVAILABLE_ICONS, DEFAULT_TAG_COLOR } from '../../../../../shared/data/CreateStore/storeData';
import { uploadMultipleImages } from '../../../services/imageUploadService';
import { getCategoryIdByName, setCachedCategories } from '../../../utils/categoryHelper';
import { toProxyUrl, touchImageUrlsFromData } from '../../../../../shared/utils/imageProxy';

// LÍMITES DE VALIDACIÓN
const LIMITS = {
  PRODUCT_NAME: { min: 3, max: 100 },
  DESCRIPTION: { min: 10, max: 1000 },
  PRICE: { min: 100, max: 99999999999, maxDigits: 11 },
  QUANTITY: { min: 0, max: 99999, maxDigits: 5 },
  IMAGES: { min: 0, max: 5, sizeInMB: 5 },
  TAGS: { min: 0, max: 10, contentMax: 100 },
  DETAILS: { min: 0, max: 15, titleMax: 50, descMax: 500 }
};

export const useProductForm = (initialProduct = null) => {
  const router = useRouter();
  const { user } = useUser();

  // Estados principales
  const [productData, setProductData] = useState(initialProductData);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showClearFormModal, setShowClearFormModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  
  // 🆕 FLAG: Rastrear si las imágenes fueron modificadas por el usuario en modo edición
  // Inicialmente FALSE hasta que el usuario agregue/elimine imágenes explícitamente
  const [imagesModified, setImagesModified] = useState(false);
  // 🆕 Almacenar datos originales de imágenes (con variantes) para pasarlos a uploadMultipleImages
  const [originalImages, setOriginalImages] = useState([]);
  const [errorMessages, setErrorMessages] = useState([]);
  const [errorSuggestion, setErrorSuggestion] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [storeId, setStoreId] = useState('');
  
  // Estados para sistemas adicionales
  const [simpleTags, setSimpleTags] = useState([]);
  const [newSimpleTagContent, setNewSimpleTagContent] = useState('');
  const [newSimpleTagColor, setNewSimpleTagColor] = useState(DEFAULT_TAG_COLOR);
  const [customDetails, setCustomDetails] = useState([]);
  const [newDetailTitle, setNewDetailTitle] = useState('');
  const [newDetailDescription, setNewDetailDescription] = useState('');
  const [nextDetailId, setNextDetailId] = useState(1);
  
  // Estados para selectores de etiquetas
  const [tagIcon, setTagIcon] = useState(AVAILABLE_ICONS[0]);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [searchIcon, setSearchIcon] = useState('');
  const iconPickerRef = useRef(null);
  const colorPickerRef = useRef(null);

  // Pre-poblar datos en modo edición
  useEffect(() => {
    if (initialProduct) {
      const prefilledBasicData = {
        nombre_producto: initialProduct.name || initialProduct.nombre || initialProduct.nombre_producto || '',
        descripcion: initialProduct.description || initialProduct.descripcion || '',
        precio_base: (
          initialProduct.price !== undefined && initialProduct.price !== null
            ? String(initialProduct.price)
            : initialProduct.precio_base !== undefined && initialProduct.precio_base !== null
              ? String(initialProduct.precio_base)
              : ''
        ),
        precio_original: initialProduct.originalPrice || initialProduct.precio_original || 0,
        descuento: initialProduct.discount || initialProduct.descuento || 0,
        cantidad: (
          initialProduct.stock !== undefined && initialProduct.stock !== null
            ? String(initialProduct.stock)
            : initialProduct.cantidad !== undefined && initialProduct.cantidad !== null
              ? String(initialProduct.cantidad)
              : ''
        ),
        categoria_principal: initialProduct.category || initialProduct.categoria || initialProduct.categoria_principal || '',
        estado: initialProduct.status || initialProduct.estado || initialProduct.estado_producto || 'disponible',
        images: [] // ✅ Inicializar array de imágenes
      };
      
      setProductData(prefilledBasicData);

      // Pre-poblar imágenes
      const images = initialProduct.images || initialProduct.imagenes || [];
      const singleImage = initialProduct.image || initialProduct.imagen;
      const allImages = images.length > 0 ? images : (singleImage ? [singleImage] : []);
      
      if (allImages.length > 0) {
        // Normalizar imágenes a URLs string - puede venir como objetos o strings
        // Preferir url_medium sobre url_large para mejor compatibilidad
        const normalizedImages = allImages.map(img => {
          let rawUrl = '';
          // Si es un objeto con url_imagen, extraer el campo
          if (typeof img === 'object' && img !== null) {
            // Intentar obtener la URL en este orden de preferencia
            rawUrl = img.url_medium || img.url_imagen || img.url_large || img.url_thumb || img.url || img.src || '';
          } else {
            // Si ya es string (URL), usarlo directamente
            rawUrl = typeof img === 'string' ? img : '';
          }
          
          // ✅ Convertir a proxy URL para que funcione con el almacenamiento remoto
          return toProxyUrl(rawUrl);
        }).filter(url => url); // Filtrar URLs vacías
        
        console.log('🖼️ Imágenes normalizadas para preview:', normalizedImages);
        console.log('🔍 Detalles de imágenes originales:', allImages);
        
        // 🆕 IMPORTANTE: Almacenar los datos originales completos (con variantes)
        // para pasarlos a uploadMultipleImages y preservar las variantes
        setOriginalImages(allImages);
        
        setImagePreviews(normalizedImages);
        setProductData(prev => ({
          ...prev,
          images: normalizedImages
        }));
        
        // 🆕 IMPORTANTE: Imágenes cargadas desde BD = NO modificadas aún
        // Solo marcar como modificadas si el usuario las agrega/elimina después
        setImagesModified(false);
      }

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

      // Store ID si está disponible
      if (initialProduct.storeId) {
        setStoreId(initialProduct.storeId);
      }
    }
  }, [initialProduct]);

  // Efectos
  useEffect(() => {
    const fetchUserStore = async () => {
      if (!user?.id) {
        return;
      }

      try {
        const response = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
          setStoreId(result.data[0].id);
          localStorage.setItem('userStores', JSON.stringify(result.data));
        }
      } catch (error) {
        console.error('Error al obtener tiendas:', error);
      }
    };

    fetchUserStore();
  }, [user]);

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

  // Cargar categorías desde Supabase
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categorias');
        const result = await response.json();
        
        if (result.success) {
          setCategories(result.data);
          // Actualizar el caché del helper
          setCachedCategories(result.data);
        }
      } catch (error) {
        console.error('Error al cargar categorías:', error);
      }
    };
    
    fetchCategories();
  }, []);

  // Funciones para etiquetas simples
  const addSimpleTag = (icon) => {
    // Validar límite de etiquetas
    if (simpleTags.length >= LIMITS.TAGS.max) {
      setFieldErrors(prev => ({
        ...prev,
        simpleTags: `Solo puedes agregar un máximo de ${LIMITS.TAGS.max} etiquetas informativas`
      }));
      return;
    }
    
    // Validar contenido
    if (newSimpleTagContent.trim() === '') {
      setFieldErrors(prev => ({
        ...prev,
        simpleTags: 'El texto de la etiqueta no puede estar vacío'
      }));
      return;
    }
    
    // Validar longitud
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
    
    // Limpiar error de etiquetas
    if (fieldErrors.simpleTags) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.simpleTags;
        return newErrors;
      });
    }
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

  const addCustomDetail = () => {
    // Validar límite de detalles
    if (customDetails.length >= LIMITS.DETAILS.max) {
      setFieldErrors(prev => ({
        ...prev,
        customDetails: `Solo puedes agregar un máximo de ${LIMITS.DETAILS.max} características personalizadas`
      }));
      return;
    }
    
    // Validar título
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
    
    // Validar descripción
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
    
    // Limpiar errores de detalles
    if (fieldErrors.customDetails || fieldErrors.detailTitle || fieldErrors.detailDescription) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.customDetails;
        delete newErrors.detailTitle;
        delete newErrors.detailDescription;
        return newErrors;
      });
    }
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

  // Funciones de manejo del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    if (name === 'precio_base' || name === 'cantidad') {
      const digitsOnly = (value ?? '').toString().replace(/\D/g, '');
      const maxDigits = name === 'precio_base'
        ? LIMITS.PRICE.maxDigits
        : LIMITS.QUANTITY.maxDigits;
      sanitizedValue = digitsOnly.slice(0, maxDigits);
    }

    setProductData(prev => ({
      ...prev,
      [name]: sanitizedValue
    }));
    
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // Constantes de validación
    const ALLOWED_FORMATS = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB en bytes
    const invalidFiles = [];
    const validFiles = [];

    files.forEach((file) => {
      const errors = [];

      // Validar formato
      if (!ALLOWED_FORMATS.includes(file.type)) {
        errors.push(`Formato no permitido: ${file.type || 'desconocido'}`);
      }

      // Validar tamaño
      if (file.size > MAX_FILE_SIZE) {
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        errors.push(`Tamaño excedido: ${sizeMB}MB (máximo 5MB)`);
      }

      // Validar límite de imágenes (validación defensiva)
      const existingImages = productData.images || [];
      if (existingImages.length + validFiles.length >= LIMITS.IMAGES.max) {
        errors.push(`Límite alcanzado: ${LIMITS.IMAGES.max} imágenes máximo`);
      }

      if (errors.length > 0) {
        invalidFiles.push({
          name: file.name,
          errors: errors,
        });
      } else {
        validFiles.push(file);
      }
    });

    // Mostrar advertencia si hay archivos inválidos
    if (invalidFiles.length > 0) {
      const errorMessages = invalidFiles.map((file) => 
        `📄 ${file.name}:\n${file.errors.map(err => `  • ${err}`).join('\n')}`
      ).join('\n\n');

      const warningMessage = 
        `⚠️ No se pudieron agregar ${invalidFiles.length} archivo(s):\n\n${errorMessages}\n\n` +
        `✅ Formatos permitidos: JPG, PNG, WEBP\n` +
        `✅ Tamaño máximo: 5MB por imagen\n` +
        `✅ Máximo ${LIMITS.IMAGES.max} imágenes`;

      setFieldErrors(prev => ({
        ...prev,
        images: warningMessage
      }));

      // Limpiar el input
      e.target.value = '';
      
      // Si no hay archivos válidos, retornar
      if (validFiles.length === 0) {
        return;
      }
    }
    
    // Limpiar error de imágenes si hay archivos válidos
    if (validFiles.length > 0 && fieldErrors.images) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.images;
        return newErrors;
      });
    }
    
    // Procesar archivos válidos
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const previewBase64 = reader.result;
        
        // ✅ OPTIMIZACIÓN: Solo guardar File object en productData (ligero)
        // Base64 solo para preview visual (imagePreviews)
        setProductData(prev => ({
          ...prev,
          images: [...prev.images, file]  // File object en lugar de base64
        }));
        
        // Preview separado para mostrar la imagen
        setImagePreviews(prev => [...prev, previewBase64]);
      };
      reader.readAsDataURL(file);
    });
    
    // 🆕 IMPORTANTE: Marcar imágenes como modificadas cuando se agregan nuevas
    // El usuario explícitamente está cambiando las imágenes
    setImagesModified(true);
    
    // Limpiar el input
    e.target.value = '';
  };

  const removeImage = (index) => {
    setProductData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    
    // 🆕 IMPORTANTE: Marcar imágenes como modificadas cuando se eliminan
    // El usuario explícitamente está cambiando las imágenes
    setImagesModified(true);
  };

  // Validaciones
  const validateForm = () => {
    const errors = [];
    const newFieldErrors = {};
    
    // Validar nombre
    if (!productData.nombre_producto.trim()) {
      errors.push('El nombre del producto es requerido');
      newFieldErrors.nombre_producto = 'El nombre del producto es requerido';
    } else if (productData.nombre_producto.trim().length < LIMITS.PRODUCT_NAME.min) {
      errors.push(`El nombre debe tener al menos ${LIMITS.PRODUCT_NAME.min} caracteres`);
      newFieldErrors.nombre_producto = `Debe tener al menos ${LIMITS.PRODUCT_NAME.min} caracteres`;
    } else if (productData.nombre_producto.trim().length > LIMITS.PRODUCT_NAME.max) {
      errors.push(`El nombre no puede superar ${LIMITS.PRODUCT_NAME.max} caracteres`);
      newFieldErrors.nombre_producto = `No puede superar ${LIMITS.PRODUCT_NAME.max} caracteres`;
    }
    
    // Validar descripción
    if (!productData.descripcion.trim()) {
      errors.push('La descripción es requerida');
      newFieldErrors.descripcion = 'La descripción es requerida';
    } else if (productData.descripcion.trim().length < LIMITS.DESCRIPTION.min) {
      errors.push(`La descripción debe tener al menos ${LIMITS.DESCRIPTION.min} caracteres`);
      newFieldErrors.descripcion = `Debe tener al menos ${LIMITS.DESCRIPTION.min} caracteres`;
    } else if (productData.descripcion.trim().length > LIMITS.DESCRIPTION.max) {
      errors.push(`La descripción no puede superar ${LIMITS.DESCRIPTION.max} caracteres`);
      newFieldErrors.descripcion = `No puede superar ${LIMITS.DESCRIPTION.max} caracteres`;
    }
    
    // Validar precio
    if (!productData.precio_base) {
      errors.push('El precio es requerido');
      newFieldErrors.precio_base = 'El precio es requerido';
    } else {
      const precio = parseFloat(productData.precio_base);
      if (precio < LIMITS.PRICE.min) {
        errors.push(`El precio debe ser al menos $${LIMITS.PRICE.min.toLocaleString()}`);
        newFieldErrors.precio_base = `Debe ser al menos $${LIMITS.PRICE.min.toLocaleString()}`;
      } else if (precio > LIMITS.PRICE.max) {
        errors.push(`El precio no puede superar $${LIMITS.PRICE.max.toLocaleString()}`);
        newFieldErrors.precio_base = `No puede superar $${LIMITS.PRICE.max.toLocaleString()}`;
      }
    }
    
    // Validar cantidad
    if (productData.cantidad === '' || productData.cantidad === null || productData.cantidad === undefined) {
      errors.push('La cantidad es requerida');
      newFieldErrors.cantidad = 'La cantidad en stock es requerida';
    } else {
      const cantidad = parseInt(productData.cantidad);
      if (cantidad < LIMITS.QUANTITY.min) {
        errors.push(`La cantidad no puede ser negativa`);
        newFieldErrors.cantidad = 'No puede ser negativa';
      } else if (cantidad > LIMITS.QUANTITY.max) {
        errors.push(`La cantidad no puede superar ${LIMITS.QUANTITY.max} unidades`);
        newFieldErrors.cantidad = `No puede superar ${LIMITS.QUANTITY.max} unidades`;
      }
    }
    
    // Validar categoría
    if (!productData.categoria_principal) {
      errors.push('La categoría es requerida');
      newFieldErrors.categoria = 'Debes seleccionar una categoría';
    }
    
    // Validar estado
    if (!productData.estado) {
      errors.push('El estado del producto es requerido');
      newFieldErrors.estado = 'Debes seleccionar un estado';
    }
    
    // Validar imágenes (validación defensiva)
    const images = productData.images || [];
    if (images.length > LIMITS.IMAGES.max) {
      errors.push(`No puedes subir más de ${LIMITS.IMAGES.max} imágenes`);
      newFieldErrors.images = `Máximo ${LIMITS.IMAGES.max} imágenes`;
    }
    
    setFieldErrors(newFieldErrors);
    
    // Scroll al primer campo con error
    if (Object.keys(newFieldErrors).length > 0) {
      const firstErrorField = Object.keys(newFieldErrors)[0];
      scrollToField(firstErrorField);
      return false; // Hay errores
    }
    
    return true; // No hay errores
  };
  
  // Función para hacer scroll al campo con error
  const scrollToField = (fieldName) => {
    let elementId = fieldName;
    
    // Mapear nombres de campo a IDs de elementos
    if (fieldName === 'images') {
      elementId = 'images-section';
    }
    
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Hacer foco si es un input
      if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT') {
        setTimeout(() => element.focus(), 500);
      }
    }
  };

  const isExampleData = () => {
    const isProductDataExample = 
      productData.nombre_producto === exampleProductData.nombre_producto &&
      productData.descripcion === exampleProductData.descripcion &&
      productData.precio_base === exampleProductData.precio_base &&
      productData.cantidad === exampleProductData.cantidad &&
      productData.categoria === exampleProductData.categoria &&
      productData.estado === exampleProductData.estado;
    
    const isSimpleTagsExample = 
      simpleTags.length === exampleSimpleTags.length &&
      simpleTags.every((tag, index) => 
        index < exampleSimpleTags.length && 
        tag.content === exampleSimpleTags[index].content
      );
    
    const isCustomDetailsExample = 
      customDetails.length === exampleCustomDetails.length &&
      customDetails.every((detail, index) => 
        index < exampleCustomDetails.length && 
        detail.title === exampleCustomDetails[index].title &&
        detail.description === exampleCustomDetails[index].description
      );
    
    return isProductDataExample && isSimpleTagsExample && isCustomDetailsExample;
  };

  // Helper: Convertir File objects a base64 para upload
  const convertFilesToBase64 = async (images) => {
    return Promise.all(images.map(async (image) => {
      // Si ya es string (URL o base64), retornar sin cambios
      if (typeof image === 'string') {
        return image;
      }
      
      // Si es File object, convertir a base64
      if (image instanceof File || image instanceof Blob) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(image);
        });
      }
      
      // Si es objeto con url_imagen, retornar la URL
      if (typeof image === 'object' && image?.url_imagen) {
        return image.url_imagen;
      }
      
      // Fallback: retornar sin cambios
      return image;
    }));
  };

  // Función principal de envío
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Verificar si hay datos de ejemplo
    if (isExampleData()) {
      setShowSecurityModal(true);
      return;
    }
    
    // Validar formulario (mostrará errores inline)
    const isValid = validateForm();
    if (!isValid) {
      // Los errores ya se muestran inline, no mostrar modal
      return;
    }
    
    if (!storeId) {
      setErrorMessages(['No tienes una tienda creada']);
      setErrorSuggestion('Primero debes crear una tienda antes de poder agregar productos.');
      setShowErrorModal(true);
      router.push('/crear-tienda');
      return;
    }
    
    setLoading(true);
    
    try {
      // 1. Obtener categoria_id desde el nombre
      const categoria_id = getCategoryIdByName(productData.categoria_principal);
      
      if (!categoria_id) {
        throw new Error(`Categoría "${productData.categoria_principal}" no encontrada`);
      }

      // 2. Subir imágenes al storage remoto y obtener URLs
      const isEditMode = initialProduct && initialProduct.id;
      console.log(`🖼️ [${isEditMode ? 'EDITAR' : 'CREAR'}] Procesando imágenes...`);
      console.log('📥 Imágenes recibidas del formulario:', productData.images);
      console.log('🔢 Total de imágenes:', productData.images?.length || 0);
      
      let imagenesData = [];
      // 🆕 CRÍTICO: Solo procesar imágenes si el usuario realmente las modificó
      // Si imagesModified = false, NO LLAMAR A uploadMultipleImages
      // Para edición sin cambios, dejar imagenesData vacío para que NO se incluya en payload
      const debenProcesarseImagenes = !isEditMode || imagesModified;
      
      if (productData.images && productData.images.length > 0 && debenProcesarseImagenes) {
        try {
          const { uploadMultipleImages } = await import('../../../services/imageUploadService');
          
          console.log('⬆️ Preparando imágenes para upload:', {
            cantidad: productData.images.length,
            tipos: productData.images.map(img => 
              typeof img === 'string' ? 'URL' : 
              img instanceof File ? 'File' : 
              img?.url_imagen ? 'Objeto URL' : 'Desconocido'
            ),
            // 🆕 Información sobre datos originales
            tieneOrigenales: originalImages.length > 0,
            cantidadOrigenales: originalImages.length
          });
          
          // ✅ OPTIMIZACIÓN: Convertir File objects a base64 solo aquí (no en el estado)
          const imagesToUpload = await convertFilesToBase64(productData.images);
          
          console.log('🔄 Imágenes convertidas para upload:', {
            antes: productData.images.length,
            después: imagesToUpload.length
          });
          
          // 🆕 Pasar datos originales a uploadMultipleImages para preservar variantes
          imagenesData = await uploadMultipleImages(
            imagesToUpload,  // ✅ Usar imágenes convertidas
            `temp_${Date.now()}`,
            productData.nombre_producto,
            originalImages  // 🆕 Enviar datos originales con variantes
          );
          
          console.log('✅ uploadMultipleImages retornó:', imagenesData);
          console.log('🔢 Total de imágenes procesadas:', imagenesData.length);
        } catch (imgError) {
          console.error('❌ Error al subir imágenes:', imgError);
          // Continuar sin imágenes
        }
      } else if (productData.images && productData.images.length > 0 && isEditMode && !imagesModified) {
        // 🆕 Modo edición SIN cambios en imágenes: No procesar
        console.log('✏️ Modo edición sin cambios en imágenes - omitiendo procesamiento para preservar variantes');
      } else {
        console.log('⚠️ No hay imágenes para procesar');
      }

      // 3. Preparar etiquetas con color e icono
      const etiquetasData = simpleTags.map(tag => ({
        nombre: tag.content,
        color: tag.color || '#4CAF50',
        icono: tag.icon?.id || null
      }));

      // 4. Preparar características
      const caracteristicasData = customDetails.map(detail => ({
        nombre: detail.title,
        valor: detail.description
      }));

      // 5. Preparar datos del producto para API
      const productPayload = {
        tienda_id: storeId,
        categoria_id: categoria_id, // Enviar ID ya resuelto en el cliente
        nombre: productData.nombre_producto,
        descripcion: productData.descripcion,
        precio_base: parseFloat(productData.precio_base),
        cantidad: parseInt(productData.cantidad),
        estado_producto: productData.estado || 'publicado',
        etiquetas: etiquetasData,
        caracteristicas: caracteristicasData
      };
      
      // ⚠️ IMPORTANTE: Solo incluir imágenes si hay cambios
      // En modo edición, si el usuario no modificó imágenes (imagesModified=false), 
      // NO incluir el campo imagenes en el payload
      // Esto previene que el backend procese imágenes cuando solo se cambió estado/nombre
      
      console.log(`[DEBUG] Decisión de imágenes en payload:`, {
        isEditMode,
        imagesModified,
        imagenesData_length: imagenesData.length,
        decision: isEditMode && !imagesModified ? 'NO ENVIAR (edit sin cambios)' : 'ENVIAR'
      });
      
      if (imagenesData.length > 0) {
        // Caso 1: SIEMPRE incluir si hay imágenes procesadas (nuevo o cambios recientes)
        productPayload.imagenes = imagenesData;
        console.log('📤 Incluyendo imágenes en payload:', imagenesData.length);
      } else if (!isEditMode) {
        // Caso 2: Modo CREAR sin imágenes = incluir array vacío (es normal)
        productPayload.imagenes = imagenesData;
        console.log('🆕 Modo crear sin imágenes (permitido)');
      } else if (isEditMode && !imagesModified) {
        // Caso 3: Modo EDITAR sin cambios en imágenes = NO incluir campo
        // 🆕 Esta es la FIX crítica: si el usuario no modificó imágenes, NO enviamos nada
        // El backend así sabrá que no debe tocar las imágenes existentes
        console.log('✏️ Modo edición sin cambios en imágenes - NO se envían (protegiendo datos existentes)');
      } else {
        // Caso 4: Modo EDITAR con cambios pero imagesData vacío (eliminó todas) = no incluir
        // Es responsabilidad del usuario no hacer esto sin intención
        console.log('⚠️ Modo edición con cambios pero sin imágenes finales');
      }

      console.log('📦 Payload que se enviará al API:', {
        estado_producto: productPayload.estado_producto,
        nombre: productPayload.nombre,
        imagenEs_field_present: 'imagenes' in productPayload,
        imagenes_count: productPayload.imagenes?.length || 'NO_ENVIADO',
        imagenesDetalle: imagenesData.length > 0 ? imagenesData.map(img => ({
          url: img.url_imagen?.substring(0, 50) + '...',
          tipo: img.tipo_imagen,
          orden: img.orden
        })) : 'SIN_CAMBIOS'
      });

      // 6. Llamar al API (crear o actualizar según el modo)
      const apiUrl = isEditMode ? `/api/products/${initialProduct.id}` : '/api/products/create';
      const method = isEditMode ? 'PUT' : 'POST';
      
      console.log(`📡 Enviando ${method} a ${apiUrl}`);
      
      const response = await fetch(apiUrl, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productPayload)
      });

      const result = await response.json();
      
      console.log(`📬 [useProductForm] Respuesta del API:`, {
        ok: response.ok,
        status: response.status,
        success: result.success,
        productId: result.product?.id,
        productName: result.product?.nombre || result.product?.name
      });

      if (!response.ok || !result.success) {
        // Errores específicos del backend
        const backendError = result.error || result.message || `Error desconocido al ${isEditMode ? 'actualizar' : 'crear'} el producto`;
        
        console.error('❌ Error en respuesta del API:', {
          status: response.status,
          error: backendError,
          result
        });
        
        if (response.status === 400) {
          setErrorMessages([backendError]);
          setErrorSuggestion('Verifica que todos los datos sean correctos y vuelve a intentarlo.');
        } else if (response.status === 401 || response.status === 403) {
          setErrorMessages(['No tienes permisos para realizar esta acción']);
          setErrorSuggestion('Verifica que hayas iniciado sesión correctamente.');
        } else if (response.status === 409) {
          setErrorMessages([backendError]);
          setErrorSuggestion('Ya existe un producto con ese nombre en tu tienda.');
        } else if (response.status === 413) {
          setErrorMessages(['Los archivos son demasiado grandes']);
          setErrorSuggestion('Reduce el tamaño de las imágenes antes de subirlas.');
        } else if (response.status >= 500) {
          setErrorMessages(['Error del servidor. Por favor intenta más tarde']);
          setErrorSuggestion('Si el problema persiste, contacta con soporte técnico.');
        } else {
          setErrorMessages([backendError]);
          setErrorSuggestion('Revisa los datos e intenta nuevamente.');
        }
        
        setShowErrorModal(true);
        return;
      }

      touchImageUrlsFromData(initialProduct, productPayload, result, imagenesData, originalImages);

      // 7. Éxito!
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error('Error al crear producto:', error);
      
      // Errores de red o inesperados
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        setErrorMessages(['Error de conexión. Verifica tu internet']);
        setErrorSuggestion('Asegúrate de tener una conexión estable a internet e intenta nuevamente.');
      } else if (error.message.includes('Categoría')) {
        setErrorMessages([error.message]);
        setErrorSuggestion('Selecciona una categoría válida de la lista.');
      } else if (error.message.includes('imagen')) {
        setErrorMessages(['Error al procesar las imágenes']);
        setErrorSuggestion('Verifica que las imágenes sean válidas y no superen el tamaño máximo.');
      } else {
        setErrorMessages([
          `Error inesperado al ${isEditMode ? 'actualizar' : 'crear'} el producto`,
          error.message || 'Por favor intenta de nuevo'
        ]);
        setErrorSuggestion('Si el problema persiste, contacta con soporte técnico.');
      }
      
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Funciones auxiliares
  const fillExampleData = useCallback(() => {
    setProductData(exampleProductData);
    setSimpleTags(exampleSimpleTags);
    setCustomDetails(exampleCustomDetails);
    setNextDetailId(4);
    setImagePreviews([]);
  }, []);

  const clearForm = useCallback(() => {
    setProductData(initialProductData);
    setSimpleTags([]);
    setCustomDetails([]);
    setNewSimpleTagContent('');
    setNewSimpleTagColor('#4CAF50');
    setNewDetailTitle('');
    setNewDetailDescription('');
    setNextDetailId(1);
    setImagePreviews([]);
    setShowClearFormModal(false);
  }, []);

  const handleGoToDashboard = () => {
    setShowSuccessModal(false);
    router.push('/dashboard');
  };

  const handleAddAnotherProduct = () => {
    setShowSuccessModal(false);
    setShowClearFormModal(true);
  };

  const handleCloseSecurityModal = () => {
    setShowSecurityModal(false);
  };

  const handleClearAndContinue = () => {
    clearForm();
    setShowSecurityModal(false);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getIconForType = (type) => {
    switch(type) {
      case 'ingredients': return '🌿';
      case 'delivery': return '🚚';
      case 'tips': return '💡';
      default: return '📋';
    }
  };

  return {
    // Datos del formulario
    productData,
    simpleTags,
    customDetails,
    imagePreviews,
    loading,
    categories,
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
    selectIcon,
    newDetailTitle,
    setNewDetailTitle,
    newDetailDescription,
    setNewDetailDescription,
    
    // Funciones del formulario
    handleChange,
    handleImageUpload,
    removeImage,
    addSimpleTag,
    removeSimpleTag,
    addCustomDetail,
    removeCustomDetail,
    updateCustomDetailTitle,
    updateCustomDetailDescription,
    handleSubmit,
    fillExampleData,
    clearForm,
    formatPrice,
    getIconForType,
    
    // Estados de modales y sus setters
    showSuccessModal,
    setShowSuccessModal,
    showClearFormModal,
    setShowClearFormModal,
    showSecurityModal,
    setShowSecurityModal,
    showErrorModal,
    setShowErrorModal,
    errorMessages,
    errorSuggestion,
    
    // Otros
    fieldErrors,
    setFieldErrors,
    handleGoToDashboard,
    handleAddAnotherProduct,
    handleCloseSecurityModal,
    handleClearAndContinue,
    
    // Límites para mostrar en UI
    LIMITS
  };
};