import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { initialProductData } from './create-product.contract';
import { getUserStoresUseCase } from '../application/use-cases/get-user-stores.use-case';
import { getCategoriesUseCase } from '../application/use-cases/get-categories.use-case';
import { setCachedCategories } from '../utils/categoryHelper';

/**
 * Hook que gestiona los estados principales del formulario de productos.
 * - Estados de datos del producto
 * - Store ID del usuario
 * - Categorías disponibles
 * - Estados de modales de UI
 */
export function useProductFormState(initialProduct = null) {
  const { user } = useUser();

  // Estados principales
  const [productData, setProductData] = useState(initialProductData);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [storeId, setStoreId] = useState('');
  
  // Estados de modales
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showClearFormModal, setShowClearFormModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessages, setErrorMessages] = useState([]);
  const [errorSuggestion, setErrorSuggestion] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Pre-poblar datos básicos en modo edición
  useEffect(() => {
    if (!initialProduct) return;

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
      images: []
    };
    
    setProductData(prefilledBasicData);

    // Store ID si está disponible
    if (initialProduct.storeId) {
      setStoreId(initialProduct.storeId);
    }
  }, [initialProduct]);

  // Obtener tienda del usuario autenticado
  useEffect(() => {
    const fetchUserStore = async () => {
      if (!user?.id) return;

      try {
        const result = await getUserStoresUseCase(user.id);
        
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

  // Cargar categorías desde use-case
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const result = await getCategoriesUseCase();
        
        if (result.success) {
          setCategories(result.data);
          setCachedCategories(result.data || []);
        }
      } catch (error) {
        console.error('Error al cargar categorías:', error);
      }
    };
    
    fetchCategories();
  }, []);

  // Manejador de cambios en campos de formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    // Sanitizar campos numéricos
    if (name === 'precio_base' || name === 'cantidad') {
      const digitsOnly = (value ?? '').toString().replace(/\D/g, '');
      const maxDigits = name === 'precio_base' ? 11 : 5;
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

  return {
    // Estados
    productData,
    setProductData,
    loading,
    setLoading,
    categories,
    storeId,
    showSuccessModal,
    setShowSuccessModal,
    showClearFormModal,
    setShowClearFormModal,
    showSecurityModal,
    setShowSecurityModal,
    showErrorModal,
    setShowErrorModal,
    errorMessages,
    setErrorMessages,
    errorSuggestion,
    setErrorSuggestion,
    fieldErrors,
    setFieldErrors,
    
    // Métodos
    handleChange
  };
}
