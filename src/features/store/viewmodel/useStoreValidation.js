import { useState, useCallback, useEffect } from 'react';
import { validateAndFormatWhatsApp } from '@/shared/utils/whatsappHelpers';

function hasPersistedStoreLogo(storeData = {}) {
  const logoDataUrl = storeData?.logoData?.url || storeData?.logoData?.url_imagen;
  if (typeof logoDataUrl === 'string' && logoDataUrl.trim()) return true;

  if (typeof storeData?.logo === 'string' && storeData.logo.trim()) return true;

  if (storeData?.logo && typeof storeData.logo === 'object') {
    const objectLogoUrl = storeData.logo.url_imagen || storeData.logo.url;
    return typeof objectLogoUrl === 'string' && objectLogoUrl.trim().length > 0;
  }

  return false;
}

/**
 * Hook para la validación del formulario de creación de tienda
 */
export const useStoreValidation = (storeData, businessDaysHook, fileUploadHook) => {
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

  const scrollToField = useCallback((fieldId) => {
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
  }, []);

  const clearFieldError = useCallback((fieldName) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  }, [fieldErrors]);

  const validateForm = useCallback(() => {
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
    if (!storeData.name?.trim()) {
      newErrors.name = 'El nombre de la tienda es obligatorio';
      if (!firstErrorField) firstErrorField = 'name';
    }
    
    // Validar descripción
    if (!storeData.description?.trim()) {
      newErrors.description = 'La descripción es obligatoria';
      if (!firstErrorField) firstErrorField = 'description';
    }
    
    // Validar logo
    if (fileUploadHook.uploading) {
      newErrors.logo = 'Espera a que termine la subida del logo para continuar';
      if (!firstErrorField) firstErrorField = 'logo-upload';
    } else if (!hasPersistedStoreLogo(storeData)) {
      newErrors.logo = 'El logo de la tienda es obligatorio';
      if (!firstErrorField) firstErrorField = 'logo-upload';
    }
    
    // Validar email
    if (!storeData.contactEmail?.trim()) {
      newErrors.contactEmail = 'El email de contacto es obligatorio';
      if (!firstErrorField) firstErrorField = 'contactEmail';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeData.contactEmail)) {
      newErrors.contactEmail = 'El email no es válido';
      if (!firstErrorField) firstErrorField = 'contactEmail';
    }
    
    // Validar teléfono
    if (!storeData.contactPhone?.trim()) {
      newErrors.contactPhone = 'El teléfono de contacto es obligatorio';
      if (!firstErrorField) firstErrorField = 'contactPhone';
    }
    
    // Validar dirección (si está habilitada)
    if (storeData.location?.enabled && !storeData.location.address?.trim()) {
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
    if (!storeData.socialMedia?.whatsapp?.trim()) {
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
      return { isValid: false, firstErrorField };
    }
    
    return { isValid: true, firstErrorField: null };
  }, [storeData, businessDaysHook.businessDays, fileUploadHook.uploading, scrollToField]);

  // Efecto para limpiar error de logo cuando se sube uno
  const clearLogoError = useCallback(() => {
    if (!fileUploadHook.uploading && hasPersistedStoreLogo(storeData) && fieldErrors.logo) {
      setFieldErrors(prev => ({ ...prev, logo: '' }));
    }
  }, [fileUploadHook.uploading, fieldErrors.logo, storeData]);

  useEffect(() => {
    clearLogoError();
  }, [clearLogoError]);

  // Efecto para limpiar error de horarios cuando se selecciona un día
  const clearBusinessDaysError = useCallback(() => {
    const selectedDays = businessDaysHook.businessDays.filter(day => day.selected);
    if (selectedDays.length > 0 && fieldErrors.businessDays) {
      setFieldErrors(prev => ({ ...prev, businessDays: '' }));
    }
  }, [businessDaysHook.businessDays, fieldErrors.businessDays]);

  return {
    fieldErrors,
    setFieldErrors,
    validateForm,
    scrollToField,
    clearFieldError,
    clearLogoError,
    clearBusinessDaysError
  };
};
