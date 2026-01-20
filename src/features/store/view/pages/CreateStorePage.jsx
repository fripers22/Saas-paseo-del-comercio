'use client';

import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../../../lib/navigation';
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';
import { IconPackage, IconTrash, IconX, IconCheck } from '@tabler/icons-react';
import { useTheme } from '../../../../shared/context/ThemeContext';
import { useUser } from '@clerk/nextjs';

// Hooks
import { useStoreForm } from './hooks/useStoreForm';
import { useTags } from './hooks/useTags';
import { useBusinessDays } from './hooks/useBusinessDays';
import { useFileUpload } from './hooks/useFileUpload';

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
  AVAILABLE_ICONS
} from '../../../../shared/data/CreateStore/storeData';

export function CreateStorePage() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { user, isLoaded } = useUser();

  // Estados
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addressInput, setAddressInput] = useState('');
  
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

  // Hooks personalizados
  const { storeData, setStoreData, handleChange: originalHandleChange, handleSocialMediaChange: originalHandleSocialMediaChange } = useStoreForm(initialStoreData);
  const tagsHook = useTags();
  const businessDaysHook = useBusinessDays();
  const fileUploadHook = useFileUpload();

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

  // Verificar límite de tiendas al cargar
  useEffect(() => {
    const checkStoreLimit = async () => {
      if (!isLoaded || !user) {
        return;
      }

      try {
        const response = await fetch(`/api/tiendas/check-limit?clerkUserId=${user.id}`);
        const result = await response.json();

        if (result.success && !result.canCreate) {
          setShowLimitModal(true);
        }
      } catch (error) {
        console.error('Error al verificar límite de tiendas:', error);
      }
    };

    checkStoreLimit();
  }, [isLoaded, user]);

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
      alert('Por favor ingresa una dirección para buscar');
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
    
    // Validar WhatsApp (obligatorio)
    if (!storeData.socialMedia.whatsapp.trim()) {
      newErrors.whatsapp = 'El número de WhatsApp es obligatorio';
      if (!firstErrorField) firstErrorField = 'whatsapp';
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
    
    const existingStores = getUserStores();
    
    if (existingStores.length > 0) {
      setShowReplaceModal(true);
      setLoading(false);
      return;
    }
    
    createNewStore();
  };

  const createNewStore = async () => {
    try {
      // Verificar autenticación
      if (!isLoaded || !user) {
        alert('⚠️ Por favor inicia sesión para crear una tienda.');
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
      
      // Usar la función de creación en Supabase
      const result = await createTiendaWithRelations(storeDataToSave, user.id);
      
      if (result.success) {
        setShowSuccessModal(true);
      } else if (result.errorType === 'DUPLICATE_STORE') {
        // Mostrar modal de duplicación en lugar de alert
        setShowDuplicateModal(true);
      } else if (result.errorType === 'STORE_LIMIT_REACHED') {
        // Mostrar modal de límite alcanzado
        setShowLimitModal(true);
      } else {
        alert(`❌ Error al crear la tienda: ${result.error || result.message}`);
      }
      
    } catch (error) {
      console.error('❌ Error creating store:', error);
      alert(`❌ Error al crear la tienda: ${error.message}`);
    } finally {
      setLoading(false);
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
      alert('❌ Error al reemplazar la tienda.');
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
    navigate(`/crear-producto`);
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
      <div className={styles["create-store-container"]}>
        <div className={styles["create-store-header"]}>
          <div className={styles["theme-toggle-container"]}>
            <ThemeToggleButton isDark={isDark} toggleTheme={toggleTheme} />
          </div>
          
          <h1>Crea tu Tienda Virtual</h1>
          <p>Comparte tus productos con el mundo en nuestro centro comercial virtual paseo del comercio</p>
          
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
                  Creando...
                </>
              ) : (
                <>
                  <IconCheck size={18} style={{ marginRight: '8px' }} />
                  Crear Mi Tienda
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