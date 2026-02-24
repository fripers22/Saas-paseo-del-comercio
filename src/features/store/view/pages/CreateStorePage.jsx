'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useNavigate } from '../../../../lib/navigation';
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';
import { IconPackage, IconTrash, IconX, IconCheck } from '@tabler/icons-react';
import { useTheme } from '../../../../shared/context/ThemeContext';
import { useUser } from '@clerk/nextjs';
import { validateAndFormatWhatsApp } from '../../../../shared/utils/whatsappHelpers';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';

// Hooks
import { useStoreForm } from './hooks/useStoreForm';
import { useTags } from './hooks/useTags';
import { useBusinessDays } from './hooks/useBusinessDays';
import { useFileUpload } from './hooks/useFileUpload';
import { useToast } from '../../../../shared/components/Toast';

// Components
import { ThemeToggleButton } from './components/ThemeToggleButton';
import { BasicInfoSection } from './components/BasicInfoSection1';
import { TagSystem } from './components/TagSystem';
import { BusinessDaysSection } from './components/BusinessDaysSection';
import { LocationSection } from './components/LocationSection';
import { ContactInfoSection } from './components/ContactInfoSection';
import { SocialMediaInputs } from './components/SocialMediaInputs';
import { ImageUpload } from './components/ImageUpload';
import { SummarySection } from './components/SummarySection1';
import styles from './CreateStorePage.module.css'; // Cambiado - asumiendo que el módulo CSS está en la misma carpeta
 
// Constants
import { 
  initialStoreData, 
  exampleStoreData, 
  exampleSimpleTags, 
  exampleBusinessDays,
  initialBusinessDays,
  getUserStores,
  deleteUserStore,
  createTiendaWithRelations,
  convertToValidURL,
  AVAILABLE_ICONS
} from '../../../../shared/data/CreateStore/storeData';

const resolveFirebaseUserIdFromStorage = () => {
  if (typeof window === 'undefined') return null;

  const directKeys = [
    'firebase_user_id',
    'firebaseUserId',
    'firebase_uid',
    'firebaseUid',
    'authUserId',
    'uid'
  ];

  for (const key of directKeys) {
    const value = window.localStorage.getItem(key);
    if (value && typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key || !key.startsWith('firebase:authUser:')) continue;

    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;

      const parsed = JSON.parse(raw);
      if (parsed?.uid && typeof parsed.uid === 'string') {
        return parsed.uid.trim();
      }
    } catch (error) {
      console.warn('⚠️ No se pudo parsear sesión Firebase desde localStorage:', error);
    }
  }

  return null;
};

export function CreateStorePage({ initialData = null }) {
  const router = useRouter();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { user, isLoaded } = useUser();
  const toast = useToast();
  
  // Detectar si estamos en proceso de carga de datos para edición
  const { edit, storeId } = router.query;
  const isWaitingForEditData = edit === 'true' && storeId && !initialData;
  
  // Modo edición: calculado dinámicamente en cada render (NO usar useState)
  // Esto permite que se actualice cuando initialData cambie
  const isEditMode = !!(initialData?.storeId && initialData?.storeData);
  
  // Debug: verificar modo edición
  useEffect(() => {
    console.log('🔍 [CreateStorePage] isEditMode:', isEditMode, '| initialData:', { 
      hasInitialData: !!initialData, 
      hasStoreId: !!initialData?.storeId,
      hasStoreData: !!initialData?.storeData 
    });
  }, [isEditMode, initialData]);

  // Estados
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addressInput, setAddressInput] = useState('');
  const [firebaseAuthUserId, setFirebaseAuthUserId] = useState(null);

  const authUserId = user?.id || firebaseAuthUserId;
  const authProvider = user?.id ? 'clerk' : firebaseAuthUserId ? 'firebase' : null;
  
  // Estados de errores para cada campo
  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    description: '',
    logo: '',
    contactEmail: '',
    contactPhone: '',
    address: '',
    businessDays: '',
    whatsapp: ''
  });

  // Determinar datos iniciales: si viene initialData, usarlo, sino usar initialStoreData
  const initialFormData = initialData?.storeData || initialStoreData;

  // Hooks personalizados
  const { storeData, setStoreData, handleChange: originalHandleChange, handleSocialMediaChange: originalHandleSocialMediaChange } = useStoreForm(initialFormData);
  const tagsHook = useTags();
  const businessDaysHook = useBusinessDays();
  const fileUploadHook = useFileUpload();

  // Efecto para cargar datos iniciales cuando se pasa initialData
  useEffect(() => {
    if (initialData) {
      // Cargar datos del formulario
      if (initialData.storeData) {
        setStoreData(initialData.storeData);
        if (initialData.storeData.location?.address) {
          setAddressInput(initialData.storeData.location.address);
        }
      }
      
      // Cargar etiquetas
      if (initialData.tags && initialData.tags.length > 0) {
        const formattedTags = initialData.tags.map((tag, index) => {
          const icon = AVAILABLE_ICONS.find(i => i.id === tag.icono) || AVAILABLE_ICONS[0];
          return {
            id: tag.id || Date.now() + index,
            icon: icon,
            text: tag.nombre || tag.etiqueta || tag.text || '',
            color: tag.color || '#000000',
            iconDefaultColor: tag.color || '#000000'
          };
        });
        tagsHook.setTags(formattedTags);
      }
      
      // Cargar horarios
      if (initialData.businessDays && initialData.businessDays.length > 0) {
        // Los horarios vienen como array de 7 elementos donde índice representa el día
        // 0=Lunes, 1=Martes, 2=Miércoles, 3=Jueves, 4=Viernes, 5=Sábado, 6=Domingo
        const updatedBusinessDays = initialBusinessDays.map((day, index) => {
          const horarioDelDia = initialData.businessDays[index];
          
          // Si hay horario definido (abierto o cerrado), cargarlo
          if (horarioDelDia && horarioDelDia.isOpen) {
            // Limpiar formato de tiempo (quitar +00 o timezone)
            const openTime = horarioDelDia.openTime?.replace(/\+.*$/, '').substring(0, 5) || '09:00';
            const closeTime = horarioDelDia.closeTime?.replace(/\+.*$/, '').substring(0, 5) || '18:00';
            
            return {
              ...day,
              selected: true,
              openTime: openTime,
              closeTime: closeTime,
              closed: false
            };
          }
          return day;
        });
        
        businessDaysHook.setBusinessDays(updatedBusinessDays);
      }
      
      // Cargar logo - procesar con selectBestImageUrl para manejar objetos con variantes
      if (initialData.logo) {
        const logoUrl = selectBestImageUrl(initialData.logo, 'medium');
        if (logoUrl) {
          fileUploadHook.setLogoPreview(logoUrl);
          
          // IMPORTANTE: También actualizar storeData.logo con la URL original
          // initialData.logo puede ser un string simple o un objeto con variantes
          // Si es objeto, extraer url_imagen; si es string, usar directamente
          let originalLogoUrl;
          if (typeof initialData.logo === 'object' && initialData.logo !== null) {
            // Es un objeto con variantes (url_imagen, url_thumb, url_medium, etc.)
            originalLogoUrl = initialData.logo.url_imagen || logoUrl;
          } else {
            // Es un string simple
            originalLogoUrl = initialData.logo;
          }
          
          setStoreData(prev => ({
            ...prev,
            logo: originalLogoUrl
          }));
          
          console.log('🖼️ [LOGO INIT] Preview:', logoUrl?.substring(0, 50));
          console.log('🖼️ [LOGO INIT] Original URL guardada en storeData:', originalLogoUrl?.substring(0, 50));
        }
      }
    }
  }, [initialData]);

  // Helper function to convert day name to number (1-7)
  const getDiaNumero = (dayName) => {
    const dias = {
      'Lunes': 1,
      'Martes': 2,
      'Miércoles': 3,
      'Jueves': 4,
      'Viernes': 5,
      'Sábado': 6,
      'Domingo': 7
    };
    return dias[dayName] || 1;
  };

  // Wrapper para handleChange que limpia errores
  const handleChange = (e) => {
    const { name } = e.target;
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
    originalHandleChange(e);
  };
  
  // Wrapper para handleSocialMediaChange que limpia error de WhatsApp
  const handleSocialMediaChange = (e) => {
    const { name } = e.target;
    if (name === 'whatsapp' && fieldErrors.whatsapp) {
      setFieldErrors(prev => ({ ...prev, whatsapp: '' }));
    }
    originalHandleSocialMediaChange(e);
  };

  // Helper para actualizar dirección desde el componente hijo
  useEffect(() => {
    window.__updateStoreAddress = (address) => {
      setStoreData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          address: address
        }
      }));
    };
    return () => {
      delete window.__updateStoreAddress;
    };
  }, [setStoreData]);

  // Limpiar error de logo cuando se sube uno
  useEffect(() => {
    if (fileUploadHook.logoPreview && fieldErrors.logo) {
      setFieldErrors(prev => ({ ...prev, logo: '' }));
    }
  }, [fileUploadHook.logoPreview]);

  // Limpiar error de horarios cuando se selecciona un día
  useEffect(() => {
    const selectedDays = businessDaysHook.businessDays.filter(day => day.selected);
    if (selectedDays.length > 0 && fieldErrors.businessDays) {
      setFieldErrors(prev => ({ ...prev, businessDays: '' }));
    }
  }, [businessDaysHook.businessDays]);

  useEffect(() => {
    if (user?.id) {
      setFirebaseAuthUserId(null);
      return;
    }

    const firebaseId = resolveFirebaseUserIdFromStorage();
    setFirebaseAuthUserId(firebaseId);
  }, [user?.id]);

  // Verificar límite de tiendas al cargar (solo en modo creación, no en edición)
  useEffect(() => {
    const checkStoreLimit = async () => {
      console.log('🟡 [CREATESTOREPAGE] Verificando límite de tiendas...');
      console.log('🟡 [CREATESTOREPAGE] isEditMode:', isEditMode);
      console.log('🟡 [CREATESTOREPAGE] isWaitingForEditData:', isWaitingForEditData);
      
      // No verificar límite si estamos en modo edición O esperando datos de edición
      if (isEditMode || isWaitingForEditData) {
        console.log('🟡 [CREATESTOREPAGE] ⏭️ Saltando verificación de límite (modo edición o cargando datos)');
        return;
      }

      if (!isLoaded && !firebaseAuthUserId) {
        console.log('🟡 [CREATESTOREPAGE] ⏭️ Estado de autenticación no listo aún');
        return;
      }

      if (!authUserId || !authProvider) {
        console.log('🟡 [CREATESTOREPAGE] ⏭️ No se detectó identidad de autenticación');
        return;
      }

      console.log('🟡 [CREATESTOREPAGE] 🔍 Consultando límite para usuario:', authUserId, '| provider:', authProvider);

      try {
        const params = new URLSearchParams({
          authUserId,
          authProvider,
        });

        if (authProvider === 'clerk') {
          params.set('clerkUserId', authUserId);
        } else if (authProvider === 'firebase') {
          params.set('firebaseUserId', authUserId);
        }

        const response = await fetch(`/api/tiendas/check-limit?${params.toString()}`);
        const result = await response.json();
        
        console.log('🟡 [CREATESTOREPAGE] Respuesta check-limit:', result);

        if (result.success && !result.canCreate) {
          console.log('🟡 [CREATESTOREPAGE] ⚠️ LÍMITE ALCANZADO - Mostrando modal');
          setShowLimitModal(true);
        } else {
          console.log('🟡 [CREATESTOREPAGE] ✅ Puede crear tienda');
        }
      } catch (error) {
        console.error('Error al verificar límite de tiendas:', error);
      }
    };

    checkStoreLimit();
  }, [isLoaded, authUserId, authProvider, firebaseAuthUserId, isEditMode, isWaitingForEditData]);

  // Efecto para detectar iOS y ajustar inputs de tiempo
  useEffect(() => {
    if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream) {
      document.documentElement.classList.add('ios-device');
      
      const timeInputs = document.querySelectorAll('.time-input');
      timeInputs.forEach(input => {
        input.closest('.time-input-wrapper')?.classList.add('ios-fix');
        input.setAttribute('type', 'time');
        
        setTimeout(() => {
          input.style.fontSize = '1rem';
          input.style.width = '90px';
        }, 100);
      });
    }
  }, []);

  const backgroundStyle = {
    minHeight: '100vh',
    backgroundImage: isDark 
      ? `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url(/assets/ImagesBackgroundHome/difuminada2.png)` 
      : `linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.9)), url(/assets/ImagesBackgroundHome/difuminada2.png)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    position: 'relative',
    transition: 'background-image 0.5s ease-in-out'
  };

  // Funciones del componente principal
  const toggleLocation = () => {
    setStoreData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        enabled: !prev.location.enabled,
        address: !prev.location.enabled ? prev.location.address : ''
      }
    }));
  };

  const searchLocation = () => {
    if (!addressInput.trim()) {
      toast.warning('Por favor ingresa una dirección para buscar', 5000);
      return;
    }
    
    setStoreData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        address: addressInput
      }
    }));
  };

  const scrollToField = (fieldId) => {
    const element = document.getElementById(fieldId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus();
      // Añadir efecto visual
      element.style.borderColor = '#f44336';
      element.style.boxShadow = '0 0 0 2px rgba(244, 67, 54, 0.2)';
      setTimeout(() => {
        element.style.borderColor = '';
        element.style.boxShadow = '';
      }, 3000);
    }
  };

  const validateForm = () => {
    const newErrors = {
      name: '',
      description: '',
      logo: '',
      contactEmail: '',
      contactPhone: '',
      address: '',
      businessDays: '',
      whatsapp: ''
    };
    
    let firstErrorField = null;
    
    // Validar nombre
    if (!storeData.name.trim()) {
      newErrors.name = 'El nombre de la tienda es obligatorio';
      if (!firstErrorField) firstErrorField = 'name';
    }
    
    // Validar descripción
    if (!storeData.description.trim()) {
      newErrors.description = 'La descripción es obligatoria';
      if (!firstErrorField) firstErrorField = 'description';
    }
    
    // Validar logo
    if (!fileUploadHook.logoPreview) {
      newErrors.logo = 'El logo de la tienda es obligatorio';
      if (!firstErrorField) firstErrorField = 'logo-upload';
    }
    
    // Validar email
    if (!storeData.contactEmail.trim()) {
      newErrors.contactEmail = 'El email de contacto es obligatorio';
      if (!firstErrorField) firstErrorField = 'contactEmail';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeData.contactEmail)) {
      newErrors.contactEmail = 'El email no es válido';
      if (!firstErrorField) firstErrorField = 'contactEmail';
    }
    
    // Validar teléfono
    if (!storeData.contactPhone.trim()) {
      newErrors.contactPhone = 'El teléfono de contacto es obligatorio';
      if (!firstErrorField) firstErrorField = 'contactPhone';
    }
    
    // Validar dirección (si está habilitada)
    if (storeData.location.enabled && !storeData.location.address.trim()) {
      newErrors.address = 'La dirección es obligatoria cuando la ubicación está habilitada';
      if (!firstErrorField) firstErrorField = 'address-input';
    }
    
    // Validar horarios (al menos un día seleccionado)
    const selectedDays = businessDaysHook.businessDays.filter(day => day.selected);
    if (selectedDays.length === 0) {
      newErrors.businessDays = 'Debes seleccionar al menos un día de apertura';
      if (!firstErrorField) firstErrorField = 'business-days-section';
    }
    
    // Validar WhatsApp (obligatorio y con código de país válido)
    if (!storeData.socialMedia.whatsapp.trim()) {
      newErrors.whatsapp = 'El número de WhatsApp es obligatorio';
      if (!firstErrorField) firstErrorField = 'whatsapp';
    } else {
      // Validar formato y código de país
      const whatsappValidation = validateAndFormatWhatsApp(storeData.socialMedia.whatsapp);
      if (!whatsappValidation.valid) {
        newErrors.whatsapp = whatsappValidation.error || 'Formato de WhatsApp inválido';
        if (!firstErrorField) firstErrorField = 'whatsapp';
      }
    }
    
    setFieldErrors(newErrors);
    
    // Si hay errores, hacer scroll al primero
    if (firstErrorField) {
      scrollToField(firstErrorField);
      return false;
    }
    
    return true;
  };

  const isExampleData = () => {
    const basicDataMatch = 
      storeData.name === exampleStoreData.name &&
      storeData.description === exampleStoreData.description &&
      storeData.contactEmail === exampleStoreData.contactEmail;
    
    let tagsMatch = false;
    if (tagsHook.tags.length === exampleSimpleTags.length) {
      if (typeof exampleSimpleTags[0] === 'string') {
        tagsMatch = tagsHook.tags.every((tag, index) => tag.text === exampleSimpleTags[index]);
      } 
      else if (exampleSimpleTags[0] && typeof exampleSimpleTags[0] === 'object') {
        tagsMatch = tagsHook.tags.every((tag, index) => {
          const exampleTag = exampleSimpleTags[index];
          return tag.text === exampleTag.text || tag.text === exampleTag;
        });
      }
    }
    
    const advancedTagsMatch = tagsHook.tags.length >= 2;
    const hasBusinessDays = businessDaysHook.businessDays.some(day => day.selected);
    
    return basicDataMatch && (tagsMatch || tagsHook.tags.length > 0) && advancedTagsMatch && hasBusinessDays;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Asegurar que la dirección se guarde si hay texto en el input
    if (storeData.location.enabled && addressInput.trim()) {
      setStoreData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          address: addressInput
        }
      }));
    }
    
    const isValid = validateForm();
    if (!isValid) {
      return; // validateForm ya muestra los errores y hace scroll
    }
    
    const exampleData = isExampleData();
    
    if (exampleData) {
      setShowSecurityModal(true);
      return;
    }
    
    setLoading(true);
    
    console.log('🟡 [CREATESTOREPAGE - SUBMIT] Verificando tiendas existentes...');
    console.log('🟡 [CREATESTOREPAGE - SUBMIT] isEditMode:', isEditMode);
    
    // Solo verificar tiendas existentes si NO estamos en modo edición
    if (!isEditMode) {
      console.log('🟡 [CREATESTOREPAGE - SUBMIT] Verificando getUserStores (modo creación)');
      const existingStores = getUserStores();
      
      console.log('🟡 [CREATESTOREPAGE - SUBMIT] Tiendas existentes encontradas:', existingStores.length);
      
      if (existingStores.length > 0) {
        console.log('🟡 [CREATESTOREPAGE - SUBMIT] ⚠️ Ya existe tienda - Mostrando modal de reemplazo');
        setShowReplaceModal(true);
        setLoading(false);
        return;
      }
    } else {
      console.log('🟡 [CREATESTOREPAGE - SUBMIT] ⏭️ Saltando verificación de tiendas existentes (modo edición)');
    }
    
    createNewStore();
  };

  const createNewStore = async () => {
    try {
      // Verificar autenticación
      if (!authUserId || !authProvider) {
        toast.warning('Por favor inicia sesión para crear una tienda (Clerk o Firebase).', 5000);
        return;
      }

      const businessDaysData = businessDaysHook.businessDays.map(day => ({
        id: day.id,
        label: day.label,
        selected: day.selected,
        closed: day.closed,
        schedule: day.closed ? 'Cerrado' : `${day.openTime} - ${day.closeTime}`,
        openTime: day.openTime,
        closeTime: day.closeTime
      }));
      
      const storeDataToSave = {
        ...storeData,
        tags: tagsHook.tags,
        businessDays: businessDaysData
      };
      
      // Si estamos en modo edición, actualizar la tienda existente
      if (isEditMode && initialData?.storeId) {
        const result = await updateTiendaWithRelations(storeDataToSave, initialData.storeId, authUserId);
        
        if (result.success) {
          touchImageUrlsFromData(initialData, storeDataToSave, result);

          // Limpiar datos temporales de upload
          fileUploadHook.setLogoPreview('');
          
          // Invalidar explícitamente la cache del servidor
          try {
            await fetch(`/api/tiendas/${initialData.storeId}?invalidate=true`, {
              method: 'POST'
            });
            console.log('✅ Cache de tienda invalidada explícitamente');
          } catch (e) {
            console.warn('⚠️ No se pudo invalidar cache:', e);
          }
          
          toast.success('Tienda actualizada exitosamente', 5000);
          
          // Forzar navegación con timestamp para evitar cache del navegador
          navigate(`/dashboard?refresh=${Date.now()}`);
        } else {
          toast.error(`Error al actualizar la tienda: ${result.error || result.message}`, 5000);
        }
        return;
      }
      
      // Usar la función de creación en Supabase para crear nueva tienda
      const result = await createTiendaWithRelations(storeDataToSave, authUserId, authProvider);
      
      if (result.success) {
        touchImageUrlsFromData(storeDataToSave, result);
        setShowSuccessModal(true);
      } else if (result.errorType === 'DUPLICATE_STORE') {
        // Mostrar modal de duplicación en lugar de alert
        setShowDuplicateModal(true);
      } else if (result.errorType === 'STORE_LIMIT_REACHED') {
        // Mostrar modal de límite alcanzado
        setShowLimitModal(true);
      } else {
        toast.error(`Error al crear la tienda: ${result.error || result.message}`, 5000);
      }
      
    } catch (error) {
      console.error('❌ Error creating/updating store:', error);
      toast.error(`Error al ${isEditMode ? 'actualizar' : 'crear'} la tienda: ${error.message}`, 5000);
    } finally {
      setLoading(false);
    }
  };

  // Función para actualizar tienda existente
  const updateTiendaWithRelations = async (storeData, storeId, userId) => {
    try {
      // 🆕 Convertir redes sociales a URLs válidas
      const redesSocialesConvertidas = {};
      if (storeData.socialMedia) {
        Object.entries(storeData.socialMedia).forEach(([key, value]) => {
          if (value && value.trim() !== '') {
            const url = value.trim();
            
            // Para WhatsApp, usar la función de validación existente
            if (key === 'whatsapp') {
              const formattedURL = validateAndFormatWhatsApp(url);
              if (formattedURL) {
                redesSocialesConvertidas[key] = formattedURL;
              }
            } else {
              // Para otras redes, convertir a URL válida
              const urlValida = convertToValidURL(url, key);
              if (urlValida) {
                redesSocialesConvertidas[key] = urlValida;
                console.log(`✅ Cliente: ${key} convertida a: ${urlValida}`);
              }
            }
          }
        });
      }
      
      // Preparar datos de la tienda
      const tiendaData = {
        nombre_tienda: storeData.name,
        descripcion: storeData.description,
        email_contacto: storeData.contactEmail,
        telefono_contacto: storeData.contactPhone,
        direccion: storeData.location?.enabled ? storeData.location.address : null,
        redes_sociales: Object.keys(redesSocialesConvertidas).length > 0 ? redesSocialesConvertidas : null,
        id_propietario: userId
      };
      
      console.log('🔍 Logo a enviar (preview):', fileUploadHook.logoPreview?.substring(0, 50));
      console.log('🔍 Logo a enviar (URL):', storeData.logo);
      console.log('🔍 Logo a enviar (substring para debug):', storeData.logo?.substring?.(0, 100));
      console.log('🔍 LogoData (con variantes):', storeData.logoData);
      console.log('🔍 Tags a enviar:', storeData.tags);
      console.log('🔍 BusinessDays a enviar:', storeData.businessDays);
      
      // 🆕 Preparar datos del logo con variantes
      // Si logoData existe (logo recién subido), enviar completo
      // Si no, enviar solo la URL (logo no cambió)
      const logoPayload = storeData.logoData ? {
        url_imagen: storeData.logoData.url || storeData.logo,
        url_thumb: storeData.logoData.url_thumb || null,
        url_medium: storeData.logoData.url_medium || null,
        url_large: storeData.logoData.url_large || null,
        variants: storeData.logoData.variants || null
      } : storeData.logo; // Solo URL si no cambió
      
      // Actualizar tienda
      const response = await fetch(`/api/tiendas/${storeId}/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tiendaData,
          tags: storeData.tags,
          businessDays: storeData.businessDays,
          logo: logoPayload
        })
      });
      
      const result = await response.json();
      
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Error al actualizar la tienda');
      }
      
      return { success: true, data: result.data };
      
    } catch (error) {
      console.error('❌ Error en updateTiendaWithRelations:', error);
      return { success: false, error: error.message };
    }
  };

  const handleReplaceStore = () => {
    try {
      const existingStores = getUserStores();
      
      if (existingStores.length > 0) {
        const oldStore = existingStores[0];
        deleteUserStore(oldStore.id);
      }
      
      createNewStore();
      setShowReplaceModal(false);
      
    } catch (error) {
      console.error('Error replacing store:', error);
      toast.error('Error al reemplazar la tienda.', 5000);
      setShowReplaceModal(false);
    }
  };

  const fillExampleData = () => {
    setStoreData(exampleStoreData);
    
    const exampleTags = [];
    
    if (exampleSimpleTags && exampleSimpleTags.length > 0) {
      if (typeof exampleSimpleTags[0] === 'string') {
        const iconIds = ['truck-delivery', 'clock', 'shield-check', 'gift'];
        const colors = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63'];
        
        exampleSimpleTags.forEach((text, index) => {
          const icon = AVAILABLE_ICONS.find(icon => icon.id === iconIds[index]) || AVAILABLE_ICONS[0];
          exampleTags.push({
            id: Date.now() + index,
            icon: icon,
            text: text,
            color: colors[index] || '#000000',
            iconDefaultColor: colors[index] || '#000000'
          });
        });
      } 
      else if (exampleSimpleTags[0] && typeof exampleSimpleTags[0] === 'object') {
        exampleSimpleTags.forEach((tagObj, index) => {
          const icon = AVAILABLE_ICONS.find(icon => icon.id === tagObj.iconId) || AVAILABLE_ICONS[0];
          
          let text = '';
          if (tagObj.text) {
            text = tagObj.text;
          } else if (tagObj.content) {
            text = tagObj.content;
          } else if (typeof tagObj === 'string') {
            text = tagObj;
          }
          
          exampleTags.push({
            id: Date.now() + index,
            icon: icon,
            text: text,
            color: tagObj.color || '#000000',
            iconDefaultColor: tagObj.iconDefaultColor || '#000000'
          });
        });
      }
    }
    
    tagsHook.setTags(exampleTags);
    businessDaysHook.setBusinessDays(exampleBusinessDays);
    setAddressInput('Calle Gran Vía, 123, Madrid, España');
  };

  const clearForm = () => {
    setStoreData(initialStoreData);
    fileUploadHook.setLogoPreview('');
    fileUploadHook.setBannerPreview('');
    tagsHook.setTags([]);
    tagsHook.setTagText('');
    tagsHook.setTagIcon(AVAILABLE_ICONS[0]);
    tagsHook.setTagColor('#000000');
    businessDaysHook.setBusinessDays(initialBusinessDays);
    businessDaysHook.setDefaultOpenTime('08:00');
    businessDaysHook.setDefaultCloseTime('22:00');
    setAddressInput('');
  };

  const handleGoToDashboard = () => {
    setShowSuccessModal(false);
    setShowDuplicateModal(false);
    navigate(`/dashboard`);
  };

  const handleAddProducts = () => {
    setShowSuccessModal(false);
    setShowDuplicateModal(false);
    // Redirigir al dashboard con parámetro para abrir modal de crear producto
    navigate(`/dashboard?openCreateProduct=true`);
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
  };

  const handleCloseDuplicateModal = () => {
    setShowDuplicateModal(false);
  };

  const handleCloseLimitModal = () => {
    setShowLimitModal(false);
    navigate('/dashboard');
  };

  const handleGoToMyStore = () => {
    setShowLimitModal(false);
    navigate('/dashboard');
  };

  const handleCloseReplaceModal = () => {
    setShowReplaceModal(false);
  };

  const handleCloseSecurityModal = () => {
    setShowSecurityModal(false);
  };

  const handleClearAndContinue = () => {
    clearForm();
    setShowSecurityModal(false);
  };

  return (
    <div 
      className={styles["create-store-page-background"]}
      style={backgroundStyle}
    >
      <button 
        className={styles["store-back-btn"]} 
        onClick={() => window.history.back()} 
        aria-label="Volver"
      >
        ←
      </button>
      <div className={styles["create-store-container"]}>
        <div className={styles["create-store-header"]}>
          <div className={styles["theme-toggle-container"]}>
            <ThemeToggleButton isDark={isDark} toggleTheme={toggleTheme} />
          </div>
          
          <h1>{isEditMode ? 'Editar Tienda' : 'Crea tu Tienda Virtual'}</h1>
          <p>{isEditMode ? 'Actualiza la información de tu tienda' : 'Comparte tus productos con el mundo en nuestro centro comercial virtual paseo del comercio'}</p>
          
          <div className={styles["header-actions"]}>
            <button 
              type="button" 
              className={styles["btn-example"]}
              onClick={fillExampleData}
              title="Ver ejemplo de tienda"
            >
              <IconPackage size={18} style={{ marginRight: '8px' }} />
              Ver Ejemplo
            </button>
            <button 
              type="button" 
              className={styles["btn-clear"]}
              onClick={clearForm}
              title="Limpiar formulario"
            >
              <IconTrash size={18} style={{ marginRight: '8px' }} />
              Limpiar
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles["create-store-form"]}>
          <BasicInfoSection 
            storeData={storeData} 
            handleChange={handleChange} 
            fieldErrors={fieldErrors}
          />
          
          <TagSystem {...tagsHook} />
          
          <BusinessDaysSection {...businessDaysHook} fieldErrors={fieldErrors} />
          
          <LocationSection 
            storeData={storeData}
            addressInput={addressInput}
            setAddressInput={setAddressInput}
            toggleLocation={toggleLocation}
            searchLocation={searchLocation}
            fieldErrors={fieldErrors}
          />
          
          <ContactInfoSection 
            storeData={storeData} 
            handleChange={handleChange}
            fieldErrors={fieldErrors}
          />
          
          <SocialMediaInputs 
            storeData={storeData} 
            handleSocialMediaChange={handleSocialMediaChange}
            fieldErrors={fieldErrors}
          />
          
          <ImageUpload 
            logoPreview={fileUploadHook.logoPreview}
            bannerPreview={fileUploadHook.bannerPreview}
            handleLogoUpload={fileUploadHook.handleLogoUpload}
            handleBannerUpload={fileUploadHook.handleBannerUpload}
            setLogoPreview={fileUploadHook.setLogoPreview}
            setBannerPreview={fileUploadHook.setBannerPreview}
            setStoreData={setStoreData}
            uploading={fileUploadHook.uploading}
            compressionProgress={fileUploadHook.compressionProgress}
            fieldErrors={fieldErrors}
          />
          
          <SummarySection 
            storeData={storeData}
            tags={tagsHook.tags}
            businessDays={businessDaysHook.businessDays}
          />
          
          <div className={styles["form-actions"]}>
            <button 
              type="button" 
              className={styles["btn-secondary"]}
              onClick={() => navigate('/')}
              disabled={loading}
            >
              <IconX size={18} style={{ marginRight: '8px' }} />
              Cancelar
            </button>
            <button 
              type="submit" 
              className={styles["btn-primary"]}
              disabled={loading || !storeData.name || !storeData.description || !storeData.contactEmail}
            >
              {loading ? (
                <>
                  <span className={styles["spinner"]}></span>
                  {isEditMode ? 'Actualizando...' : 'Creando...'}
                </>
              ) : (
                <>
                  <IconCheck size={18} style={{ marginRight: '8px' }} />
                  {isEditMode ? 'Actualizar Tienda' : 'Crear Mi Tienda'}
                </>
              )}
            </button>
          </div>
        </form>

        <ConfirmModal
          isOpen={showSuccessModal}
          onClose={handleCloseSuccessModal}
          title="¡Tienda Creada con Éxito! 🎉"
          message={`Tu tienda "${String(storeData.name || '')}" ha sido creada exitosamente.`}
          confirmText="Ir al Dashboard"
          cancelText="Agregar Productos"
          onConfirm={handleGoToDashboard}
          onCancel={handleAddProducts}
          type="success"
        />

        <ConfirmModal
          isOpen={showReplaceModal}
          onClose={handleCloseReplaceModal}
          title="¿Reemplazar Tienda Existente?"
          message="Ya tienes una tienda creada. Si creas una nueva, la tienda anterior será eliminada."
          confirmText="Sí, Reemplazar"
          cancelText="Cancelar"
          onConfirm={handleReplaceStore}
          onCancel={handleCloseReplaceModal}
          type="warning"
        />

        <ConfirmModal
          isOpen={showSecurityModal}
          onClose={handleCloseSecurityModal}
          title=" Datos de Ejemplo Detectados"
          message={`
Estás usando datos de ejemplo para crear tu tienda.

¿Qué quieres hacer?
          `.trim()}
          confirmText="Sí, Limpiar Todo"
          cancelText="No, Voy a Editar"
          onConfirm={handleClearAndContinue}
          onCancel={handleCloseSecurityModal}
          type="warning"
        />

        <ConfirmModal
          isOpen={showDuplicateModal}
          onClose={handleCloseDuplicateModal}
          title="⚠️ Tienda Duplicada"
          message={`Ya existe una tienda con el nombre "${String(storeData.name || '')}". Por favor, cambia el nombre de tu tienda e intenta nuevamente.`}
          confirmText="Cerrar"
          onConfirm={handleCloseDuplicateModal}
          type="warning"
        />

        <ConfirmModal
          isOpen={showLimitModal}
          onClose={handleCloseLimitModal}
          title="🏪 Límite de Tiendas Alcanzado"
          message="Actualmente el límite es de 1 tienda por usuario. Ya tienes una tienda creada. Puedes administrarla desde tu dashboard."
          confirmText="Ir a Mi Tienda"
          onConfirm={handleGoToMyStore}
          type="info"
        />
      </div>
    </div>
  );
}

export default CreateStorePage;