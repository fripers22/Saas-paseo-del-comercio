import { useState, useEffect, useRef } from 'react';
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

// LÍMITES DE VALIDACIÓN
const LIMITS = {
  PRODUCT_NAME: { min: 3, max: 100 },
  DESCRIPTION: { min: 10, max: 1000 },
  PRICE: { min: 100, max: 100000000 },
  QUANTITY: { min: 0, max: 10000 },
  IMAGES: { min: 0, max: 5, sizeInMB: 5 },
  TAGS: { min: 0, max: 10, contentMax: 100 },
  DETAILS: { min: 0, max: 15, titleMax: 100, descMax: 500 }
};

export const useProductForm = (initialProduct = null) => {
  const router = useRouter();
  const { user } = useUser();
  
  console.log('👤 Hook inicializado. Usuario Clerk:', user?.id || 'NO HAY USUARIO');
  console.log('📝 Modo edición:', initialProduct ? 'SÍ' : 'NO', initialProduct);
  
  // Estados principales
  const [productData, setProductData] = useState(initialProductData);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showClearFormModal, setShowClearFormModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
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
      console.log('📝 Pre-poblando producto para edición:', initialProduct);
      
      // Datos básicos
      setProductData({
        nombre_producto: initialProduct.name || '',
        descripcion: initialProduct.description || '',
        precio_base: initialProduct.price || 0,
        precio_original: initialProduct.originalPrice || 0,
        descuento: initialProduct.discount || 0,
        cantidad: initialProduct.stock || 0,
        categoria_principal: initialProduct.category || '',
        estado: initialProduct.status || 'disponible',
        detalles_adicionales: initialProduct.additionalDetails || ''
      });

      // Pre-poblar imágenes
      if (initialProduct.images && initialProduct.images.length > 0) {
        setImagePreviews(initialProduct.images);
      }

      // Pre-poblar tags
      if (initialProduct.tags && initialProduct.tags.length > 0) {
        const mappedTags = initialProduct.tags.map((tag, idx) => ({
          id: `tag_${idx}_${Date.now()}`,
          content: typeof tag === 'string' ? tag : (tag.content || tag.text || ''),
          color: tag.color || DEFAULT_TAG_COLOR,
          icon: tag.icon || AVAILABLE_ICONS[0]
        }));
        setSimpleTags(mappedTags);
      }

      // Pre-poblar detalles personalizados
      if (initialProduct.customDetails && initialProduct.customDetails.length > 0) {
        const mappedDetails = initialProduct.customDetails.map((detail, idx) => ({
          id: `detail_${idx}_${Date.now()}`,
          title: detail.title || detail.nombre || '',
          description: detail.description || detail.valor || '',
          iconType: detail.iconType || 'default'
        }));
        setCustomDetails(mappedDetails);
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
        console.log('⏳ Sin usuario, no se puede obtener tienda');
        return;
      }

      try {
        console.log('🏪 Buscando tienda para usuario:', user.id);
        const response = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
        const result = await response.json();
        
        console.log('📦 Respuesta de tiendas:', result);
        
        if (result.success && result.data.length > 0) {
          console.log('✅ Tienda encontrada:', result.data[0].id);
          setStoreId(result.data[0].id);
          // Actualizar localStorage para compatibilidad
          localStorage.setItem('userStores', JSON.stringify(result.data));
        } else {
          console.log('❌ No se encontraron tiendas para este usuario');
        }
      } catch (error) {
        console.error('❌ Error al obtener tiendas:', error);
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
      setErrorMessages([`Solo puedes agregar un máximo de ${LIMITS.TAGS.max} etiquetas informativas`]);
      setErrorSuggestion('Elimina alguna etiqueta existente si necesitas agregar una nueva.');
      setShowErrorModal(true);
      return;
    }
    
    // Validar contenido
    if (newSimpleTagContent.trim() === '') {
      setErrorMessages(['El texto de la etiqueta no puede estar vacío']);
      setErrorSuggestion('Escribe un texto descriptivo para la etiqueta.');
      setShowErrorModal(true);
      return;
    }
    
    // Validar longitud
    if (newSimpleTagContent.trim().length > LIMITS.TAGS.contentMax) {
      setErrorMessages([`El texto de la etiqueta no puede superar ${LIMITS.TAGS.contentMax} caracteres`]);
      setErrorSuggestion('Intenta resumir el texto de la etiqueta.');
      setShowErrorModal(true);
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
      setErrorMessages([`Solo puedes agregar un máximo de ${LIMITS.DETAILS.max} características personalizadas`]);
      setErrorSuggestion('Elimina alguna característica existente si necesitas agregar una nueva.');
      setShowErrorModal(true);
      return;
    }
    
    // Validar título
    if (newDetailTitle.trim() === '') {
      setErrorMessages(['El título de la característica no puede estar vacío']);
      setErrorSuggestion('Escribe un título descriptivo como "Ingredientes", "Material", etc.');
      setShowErrorModal(true);
      return;
    }
    
    if (newDetailTitle.trim().length > LIMITS.DETAILS.titleMax) {
      setErrorMessages([`El título no puede superar ${LIMITS.DETAILS.titleMax} caracteres`]);
      setErrorSuggestion('Intenta resumir el título de la característica.');
      setShowErrorModal(true);
      return;
    }
    
    // Validar descripción
    if (newDetailDescription.trim() === '') {
      setErrorMessages(['La descripción de la característica no puede estar vacía']);
      setErrorSuggestion('Agrega una descripción detallada para esta característica.');
      setShowErrorModal(true);
      return;
    }
    
    if (newDetailDescription.trim().length > LIMITS.DETAILS.descMax) {
      setErrorMessages([`La descripción no puede superar ${LIMITS.DETAILS.descMax} caracteres`]);
      setErrorSuggestion('Intenta resumir la descripción de la característica.');
      setShowErrorModal(true);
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
    setProductData(prev => ({
      ...prev,
      [name]: value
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
    const file = e.target.files[0];
    if (file) {
      // Validar límite de imágenes
      if (productData.images.length >= LIMITS.IMAGES.max) {
        setErrorMessages([`Solo puedes subir un máximo de ${LIMITS.IMAGES.max} imágenes`]);
        setErrorSuggestion('Elimina alguna imagen existente antes de agregar una nueva.');
        setShowErrorModal(true);
        return;
      }
      
      // Validar tamaño
      if (file.size > LIMITS.IMAGES.sizeInMB * 1024 * 1024) {
        setErrorMessages([`La imagen es demasiado grande. Máximo ${LIMITS.IMAGES.sizeInMB}MB`]);
        setErrorSuggestion('Intenta comprimir la imagen antes de subirla o usa una de menor resolución.');
        setShowErrorModal(true);
        return;
      }
      
      // Validar tipo
      if (!file.type.startsWith('image/')) {
        setErrorMessages(['Solo puedes subir archivos de imagen (JPG, PNG, GIF, WebP)']);
        setErrorSuggestion('Verifica que el archivo sea una imagen válida.');
        setShowErrorModal(true);
        return;
      }
        
        // Limpiar error de imágenes
        if (fieldErrors.images) {
          setFieldErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors.images;
            return newErrors;
          });
        }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImage = reader.result;
        setProductData(prev => ({
          ...prev,
          images: [...prev.images, newImage]
        }));
        setImagePreviews([...imagePreviews, newImage]);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index) => {
    setProductData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  // Validaciones
  const validateForm = () => {
    const errors = [];
    const newFieldErrors = {};
    
    console.log('📋 Validando formulario con datos:', {
      nombre: productData.nombre_producto,
      descripcion: productData.descripcion?.substring(0, 50) + '...',
      precio: productData.precio_base,
      cantidad: productData.cantidad,
      categoria: productData.categoria,
      estado: productData.estado,
      imagesCount: productData.images?.length || 0
    });
    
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
    if (!productData.categoria) {
      errors.push('La categoría es requerida');
      newFieldErrors.categoria = 'Debes seleccionar una categoría';
    }
    
    // Validar estado
    if (!productData.estado) {
      errors.push('El estado del producto es requerido');
      newFieldErrors.estado = 'Debes seleccionar un estado';
    }
    
    // Validar imágenes
    if (productData.images.length > LIMITS.IMAGES.max) {
      errors.push(`No puedes subir más de ${LIMITS.IMAGES.max} imágenes`);
      newFieldErrors.images = `Máximo ${LIMITS.IMAGES.max} imágenes`;
    }
    
    setFieldErrors(newFieldErrors);
    
    console.log('🔍 Resultado de validación:', {
      hasErrors: Object.keys(newFieldErrors).length > 0,
      fieldErrors: newFieldErrors,
      allErrors: errors
    });
    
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

  // Función principal de envío
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🚀 HandleSubmit iniciado, storeId actual:', storeId);
    
    // Verificar si hay datos de ejemplo
    if (isExampleData()) {
      setShowSecurityModal(true);
      return;
    }
    
    // Validar formulario (mostrará errores inline)
    const isValid = validateForm();
    if (!isValid) {
      // Los errores ya se muestran inline, no mostrar modal
      console.log('❌ Validación fallida. Errores encontrados.');
      return;
    }
    
    console.log('🏢 Verificando storeId:', storeId, '| Vacío?', !storeId);
    
    if (!storeId) {
      console.log('❌ storeId vacío - Usuario no tiene tienda');
      setErrorMessages(['No tienes una tienda creada']);
      setErrorSuggestion('Primero debes crear una tienda antes de poder agregar productos.');
      setShowErrorModal(true);
      router.push('/crear-tienda');
      return;
    }
    
    setLoading(true);
    console.log('✅ Iniciando creación de producto...');
    
    try {
      // 1. Obtener categoria_id desde el nombre
      const categoria_id = getCategoryIdByName(productData.categoria);
      
      if (!categoria_id) {
        throw new Error(`Categoría "${productData.categoria}" no encontrada`);
      }

      // 2. Subir imágenes a Contabo y obtener URLs
      let imagenesData = [];
      if (productData.images && productData.images.length > 0) {
        try {
          const { uploadMultipleImages } = await import('../../../services/imageUploadService');
          imagenesData = await uploadMultipleImages(
            productData.images, 
            `temp_${Date.now()}`,
            productData.nombre_producto
          );
        } catch (imgError) {
          console.error('Error al subir imágenes:', imgError);
          // Continuar sin imágenes
        }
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
        imagenes: imagenesData,
        etiquetas: etiquetasData,
        caracteristicas: caracteristicasData
      };

      // 6. Llamar al API (crear o actualizar según el modo)
      const isEditMode = initialProduct && initialProduct.id;
      const apiUrl = isEditMode ? `/api/products/${initialProduct.id}` : '/api/products/create';
      const method = isEditMode ? 'PUT' : 'POST';
      
      console.log(`${isEditMode ? '📝 Actualizando' : '🆕 Creando'} producto en:`, apiUrl);
      
      const response = await fetch(apiUrl, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productPayload)
      });

      const result = await response.json();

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

      // 7. Éxito!
      console.log(`✅ Producto ${isEditMode ? 'actualizado' : 'creado'} exitosamente:`, result.data);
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
  const fillExampleData = () => {
    setProductData(exampleProductData);
    setSimpleTags(exampleSimpleTags);
    setCustomDetails(exampleCustomDetails);
    setNextDetailId(4);
    setImagePreviews([]);
  };

  const clearForm = () => {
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
  };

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
    handleGoToDashboard,
    handleAddAnotherProduct,
    handleCloseSecurityModal,
    handleClearAndContinue,
    
    // Límites para mostrar en UI
    LIMITS
  };
};