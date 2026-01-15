import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  productCategories,
  productStatusOptions,
  initialProductData,
  exampleProductData,
  exampleSimpleTags,
  exampleCustomDetails
} from '../../../../../shared/data/CreateProduct/productData';

export const useProductForm = () => {
  const router = useRouter();
  
  // Estados principales
  const [productData, setProductData] = useState(initialProductData);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showClearFormModal, setShowClearFormModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [newProductId, setNewProductId] = useState('');
  const [storeId, setStoreId] = useState('');
  
  // Estados para sistemas adicionales
  const [simpleTags, setSimpleTags] = useState([]);
  const [newSimpleTagContent, setNewSimpleTagContent] = useState('');
  const [customDetails, setCustomDetails] = useState([]);
  const [newDetailTitle, setNewDetailTitle] = useState('');
  const [newDetailDescription, setNewDetailDescription] = useState('');
  
  // Referencias
  const tagIdCounter = useRef(1);
  const [nextDetailId, setNextDetailId] = useState(1);

  // Efectos
  useEffect(() => {
    const userStores = JSON.parse(localStorage.getItem('userStores')) || [];
    if (userStores.length > 0) {
      setStoreId(userStores[0].id);
    }
  }, []);

  // Funciones para etiquetas simples
  const addSimpleTag = () => {
    if (newSimpleTagContent.trim() === '') {
      alert('Por favor ingresa un texto para la etiqueta informativa');
      return;
    }
    
    const newTag = {
      id: `tag_${tagIdCounter.current}`,
      content: newSimpleTagContent.trim()
    };
    
    tagIdCounter.current += 1;
    setSimpleTags([...simpleTags, newTag]);
    setNewSimpleTagContent('');
  };

  const removeSimpleTag = (id) => {
    setSimpleTags(simpleTags.filter(tag => tag.id !== id));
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
    if (newDetailTitle.trim() === '') {
      alert('Por favor ingresa un título para el detalle');
      return;
    }
    
    if (newDetailDescription.trim() === '') {
      alert('Por favor ingresa una descripción para el detalle');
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
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('⚠️ La imagen es demasiado grande. Máximo 5MB.');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        alert('⚠️ Por favor, sube solo imágenes.');
        return;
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
    
    if (!productData.nombre_producto.trim()) {
      errors.push('El nombre del producto es requerido');
    }
    
    if (!productData.descripcion.trim()) {
      errors.push('La descripción es requerida');
    }
    
    if (!productData.precio_base) {
      errors.push('El precio es requerido');
    } else if (parseFloat(productData.precio_base) <= 0) {
      errors.push('El precio debe ser mayor a 0');
    }
    
    if (!productData.cantidad) {
      errors.push('La cantidad es requerida');
    } else if (parseInt(productData.cantidad) < 0) {
      errors.push('La cantidad no puede ser negativa');
    }
    
    if (!productData.categoria) {
      errors.push('La categoría es requerida');
    }
    
    return errors;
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
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (isExampleData()) {
      setShowSecurityModal(true);
      return;
    }
    
    const errors = validateForm();
    if (errors.length > 0) {
      alert(`⚠️ Por favor corrige los siguientes errores:\n\n• ${errors.join('\n• ')}`);
      return;
    }
    
    if (!storeId) {
      alert('⚠️ No tienes una tienda creada. Primero crea una tienda.');
      router.push('/crear-tienda');
      return;
    }
    
    setLoading(true);
    
    try {
      const productId = `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const newProduct = {
        id: productId,
        id_tienda: storeId,
        categoria: productData.categoria,
        nombre_producto: productData.nombre_producto,
        descripcion: productData.descripcion,
        precio_base: parseFloat(productData.precio_base),
        cantidad: parseInt(productData.cantidad),
        estado: productData.estado,
        detalles_adicionales: productData.detalles_adicionales || '',
        simpleTags: simpleTags,
        customDetails: customDetails,
        images: productData.images,
        calificacion_promedio: 0,
        total_valoraciones: 0,
        fecha_cambio: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const existingProducts = JSON.parse(localStorage.getItem(`products_${storeId}`)) || [];
      const updatedProducts = [...existingProducts, newProduct];
      localStorage.setItem(`products_${storeId}`, JSON.stringify(updatedProducts));
      
      setNewProductId(productId);
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error('Error creating product:', error);
      alert('❌ Error al crear el producto. Por favor, intenta de nuevo.');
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
    setNewDetailTitle('');
    setNewDetailDescription('');
    setNextDetailId(1);
    tagIdCounter.current = 1;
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

  // Añadir console.log para debuggear antes del return
  console.log('Hook returning setShowClearFormModal:', typeof setShowClearFormModal);

  return {
    // Datos del formulario
    productData,
    simpleTags,
    customDetails,
    imagePreviews,
    loading,
    storeId,
    newSimpleTagContent,
    setNewSimpleTagContent,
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
    isExampleData,
    validateForm,
    
    // Estados de modales y sus setters
    showSuccessModal,
    setShowSuccessModal,
    showClearFormModal,
    setShowClearFormModal, // Asegurarse que esté aquí
    showSecurityModal,
    setShowSecurityModal,
    
    // Otros
    newProductId,
    handleGoToDashboard,
    handleAddAnotherProduct,
    handleCloseSecurityModal,
    handleClearAndContinue
  };
};