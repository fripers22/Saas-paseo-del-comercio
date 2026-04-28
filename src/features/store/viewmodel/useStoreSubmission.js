import { useCallback } from 'react';
import { validateAndFormatWhatsApp } from '@/shared/utils/whatsappHelpers';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';
import { 
  getUserStores, 
  deleteUserStore, 
  createTiendaWithRelations,
  exampleStoreData,
  exampleSimpleTags,
  exampleBusinessDays,
  AVAILABLE_ICONS,
  convertToValidURL
} from '@/features/store/viewmodel/create-store.contract';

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
 * Hook para manejar el envío de datos de la tienda
 */
export const useStoreSubmission = ({ 
  authUserId, 
  authProvider, 
  isEditMode, 
  storeId,
  modals,
  toast,
  navigate
}) => {

  // Función para verificar si son datos de ejemplo
  const isExampleData = useCallback((storeData, tagsHook, businessDaysHook) => {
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
  }, []);

  // Llenar datos de ejemplo
  const fillExampleData = useCallback((setStoreData, tagsHook, businessDaysHook, setAddressInput) => {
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
          let text = tagObj.text || tagObj.content || (typeof tagObj === 'string' ? tagObj : '');
          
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
  }, []);

  // Función para actualizar tienda existente
  const updateTiendaWithRelations = useCallback(async (storeData, storeId, userId) => {
    try {
      const redesSocialesConvertidas = {};
      if (storeData.socialMedia) {
        Object.entries(storeData.socialMedia).forEach(([key, value]) => {
          if (value && value.trim() !== '') {
            const url = value.trim();
            if (key === 'whatsapp') {
              const result = validateAndFormatWhatsApp(url);
              if (result && result.valid && result.url) {
                redesSocialesConvertidas[key] = result.url;
              }
            } else {
              const urlValida = convertToValidURL(url, key);
              if (urlValida) {
                redesSocialesConvertidas[key] = urlValida;
              }
            }
          }
        });
      }
      
      const tiendaData = {
        nombre_tienda: storeData.name,
        descripcion: storeData.description,
        email_contacto: storeData.contactEmail,
        telefono_contacto: storeData.contactPhone,
        direccion: storeData.location?.enabled ? storeData.location.address : null,
        redes_sociales: Object.keys(redesSocialesConvertidas).length > 0 ? redesSocialesConvertidas : null,
        id_propietario: userId
      };
      
      const logoPayload = storeData.logoData ? {
        url_imagen: storeData.logoData.url || storeData.logo,
        url_thumb: storeData.logoData.url_thumb || null,
        url_medium: storeData.logoData.url_medium || null,
        url_large: storeData.logoData.url_large || null,
        variants: storeData.logoData.variants || null
      } : storeData.logo;
      
      const response = await fetch(`/api/tiendas/${storeId}/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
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
  }, []);

  // Función principal de submit
  const handleSubmit = useCallback(async (storeData, tagsHook, businessDaysHook, fileUploadHook, setLoading, isEditMode) => {
    if (!authUserId || !authProvider) {
      toast?.warning('Por favor inicia sesión para crear una tienda (Clerk o Firebase).', 5000);
      setLoading(false);
      return;
    }

    if (fileUploadHook?.uploading) {
      toast?.warning('Espera a que termine la subida del logo antes de continuar.', 5000);
      setLoading(false);
      return;
    }

    if (!hasPersistedStoreLogo(storeData)) {
      toast?.warning('Debes subir un logo válido de la tienda antes de continuar.', 5000);
      setLoading(false);
      return;
    }

    try {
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
      
      // Modo edición
      if (isEditMode && storeId) {
        const result = await updateTiendaWithRelations(storeDataToSave, storeId, authUserId);
        
        if (result.success) {
          touchImageUrlsFromData(storeDataToSave, result);
          fileUploadHook.setLogoPreview('');
          
          try {
            await fetch(`/api/tiendas/${storeId}?invalidate=true`, { method: 'POST' });
          } catch (e) {
            console.warn('⚠️ No se pudo invalidar cache:', e);
          }
          
          toast?.success('Tienda actualizada exitosamente', 5000);
          navigate(`/dashboard?refresh=${Date.now()}`);
        } else {
          toast?.error(`Error al actualizar la tienda: ${result.error || result.message}`, 5000);
        }
        setLoading(false);
        return;
      }
      
      // Crear nueva tienda - verificar si ya existe
      const existingStores = getUserStores();
      if (existingStores.length > 0) {
        modals?.setShowReplaceModal(true);
        setLoading(false);
        return;
      }
      
      // Crear tienda
      const result = await createTiendaWithRelations(storeDataToSave, authUserId, authProvider);
      
      if (result.success) {
        touchImageUrlsFromData(storeDataToSave, result);
        modals?.setShowSuccessModal(true);
      } else if (result.errorType === 'DUPLICATE_STORE') {
        modals?.setShowDuplicateModal(true);
      } else if (result.errorType === 'STORE_LIMIT_REACHED') {
        modals?.setShowLimitModal(true);
      } else {
        toast?.error(`Error al crear la tienda: ${result.error || result.message}`, 5000);
      }
      
    } catch (error) {
      console.error('❌ Error creating/updating store:', error);
      toast?.error(`Error al crear la tienda: ${error.message}`, 5000);
    } finally {
      setLoading(false);
    }
  }, [authUserId, authProvider, isEditMode, storeId, toast, modals, navigate, updateTiendaWithRelations]);

  // Reemplazar tienda
  const replaceStore = useCallback(async (storeData, tagsHook, businessDaysHook, fileUploadHook, setLoading) => {
    const existingStores = getUserStores();
    
    if (existingStores.length > 0) {
      const oldStore = existingStores[0];
      deleteUserStore(oldStore.id);
    }
    
    // Continuar con la creación
    await handleSubmit(storeData, tagsHook, businessDaysHook, fileUploadHook, setLoading, false);
  }, [handleSubmit]);

  return {
    toast,
    isExampleData,
    fillExampleData,
    handleSubmit,
    replaceStore,
    updateTiendaWithRelations
  };
};
