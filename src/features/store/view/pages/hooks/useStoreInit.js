import { useState, useEffect, useCallback } from 'react';
import { useStoreForm } from './useStoreForm';
import { useTags } from './useTags';
import { useBusinessDays } from './useBusinessDays';
import { useFileUpload } from './useFileUpload';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import { initialStoreData, exampleStoreData, exampleSimpleTags, exampleBusinessDays, initialBusinessDays, AVAILABLE_ICONS } from '@/shared/data/CreateStore/storeData';

/**
 * Hook para inicializar los datos del formulario de tienda
 */
export const useStoreInit = (initialData, isLoaded, firebaseAuthUserId) => {
  // Determinar datos iniciales
  const initialFormData = initialData?.storeData || initialStoreData;

  // Hooks del formulario
  const { storeData, setStoreData, handleChange: originalHandleChange, handleSocialMediaChange: originalHandleSocialMediaChange } = useStoreForm(initialFormData);
  const tagsHook = useTags();
  const businessDaysHook = useBusinessDays();
  const fileUploadHook = useFileUpload();

  // Estado de dirección
  const [addressInput, setAddressInput] = useState('');

  // Wrapper para handleChange que limpia errores
  const handleChange = useCallback((e) => {
    originalHandleChange(e);
  }, [originalHandleChange]);

  // Wrapper para handleSocialMediaChange
  const handleSocialMediaChange = useCallback((e) => {
    originalHandleSocialMediaChange(e);
  }, [originalHandleSocialMediaChange]);

  // Cargar datos iniciales cuando se pasa initialData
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
        const updatedBusinessDays = initialBusinessDays.map((day, index) => {
          const horarioDelDia = initialData.businessDays[index];
          
          if (horarioDelDia && horarioDelDia.isOpen) {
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
      
      // Cargar logo
      if (initialData.logo) {
        const logoUrl = selectBestImageUrl(initialData.logo, 'medium');
        if (logoUrl) {
          fileUploadHook.setLogoPreview(logoUrl);
          
          let originalLogoUrl;
          if (typeof initialData.logo === 'object' && initialData.logo !== null) {
            originalLogoUrl = initialData.logo.url_imagen || logoUrl;
          } else {
            originalLogoUrl = initialData.logo;
          }
          
          setStoreData(prev => ({
            ...prev,
            logo: originalLogoUrl
          }));
          
          console.log('🖼️ [LOGO INIT] Preview:', logoUrl?.substring(0, 50));
        }
      }
    }
  }, [initialData]);

  // Helper para actualizar dirección desde el componente hijo
  useEffect(() => {
    window.__updateStoreAddress = (address) => {
      setStoreData(prev => ({
        ...prev,
        location: { ...prev.location, address }
      }));
    };
    return () => {
      delete window.__updateStoreAddress;
    };
  }, [setStoreData]);

  // Función para limpiar el formulario
  const clearForm = useCallback(() => {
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
  }, []);

  return {
    storeData,
    setStoreData,
    addressInput,
    setAddressInput,
    tagsHook,
    businessDaysHook,
    fileUploadHook,
    handleChange,
    handleSocialMediaChange,
    clearForm
  };
};
