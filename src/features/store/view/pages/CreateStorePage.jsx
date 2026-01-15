'use client';

import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../../../lib/navigation';
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';
import { IconPackage, IconTrash, IconX, IconCheck } from '@tabler/icons-react';
import { useTheme } from '../../../../shared/context/ThemeContext';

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
  exampleAdvancedTags, 
  exampleBusinessDays,
  initialBusinessDays // Asegúrate de que esta constante exista
} from '../../../../shared/data/CreateStore/storeData';
import { AVAILABLE_ICONS } from './constants/icons';

export function CreateStorePage() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  // Estados
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [newStoreId, setNewStoreId] = useState('');
  const [loading, setLoading] = useState(false);
  const [addressInput, setAddressInput] = useState('');

  // Hooks personalizados
  const { storeData, setStoreData, handleChange, handleSocialMediaChange } = useStoreForm(initialStoreData);
  const tagsHook = useTags();
  const businessDaysHook = useBusinessDays();
  const fileUploadHook = useFileUpload();

  // Efecto para detectar iOS
  useEffect(() => {
    if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream) {
      document.documentElement.classList.add('ios-device');
      
      document.addEventListener('DOMContentLoaded', function() {
        const timeInputs = document.querySelectorAll('.time-input');
        timeInputs.forEach(input => {
          input.closest('.time-input-wrapper')?.classList.add('ios-fix');
          input.setAttribute('type', 'time');
          
          setTimeout(() => {
            input.style.fontSize = '1rem';
            input.style.width = '90px';
          }, 100);
        });
      });
    }
  }, []);

  // Efecto para popups
  useEffect(() => {
    if (tagsHook.showIconPicker || tagsHook.showColorPicker) {
      document.body.classList.add('popup-open');
    } else {
      document.body.classList.remove('popup-open');
    }
    
    return () => {
      document.body.classList.remove('popup-open');
    };
  }, [tagsHook.showIconPicker, tagsHook.showColorPicker]);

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

  const validateForm = () => {
    const errors = [];
    
    if (!storeData.name.trim()) {
      errors.push('El nombre de la tienda es requerido');
    }
    
    if (!storeData.description.trim()) {
      errors.push('La descripción es requerida');
    }
    
    if (!storeData.category) {
      errors.push('La categoría es requerida');
    }
    
    if (!storeData.contactEmail.trim()) {
      errors.push('El email de contacto es requerido');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeData.contactEmail)) {
      errors.push('El email no es válido');
    }
    
    return errors;
  };

  const isExampleData = () => {
    const basicDataMatch = 
      storeData.name === exampleStoreData.name &&
      storeData.description === exampleStoreData.description &&
      storeData.category === exampleStoreData.category &&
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
    
    const errors = validateForm();
    if (errors.length > 0) {
      alert(`⚠️ Por favor corrige los siguientes errores:\n\n• ${errors.join('\n• ')}`);
      return;
    }
    
    const exampleData = isExampleData();
    
    if (exampleData) {
      setShowSecurityModal(true);
      return;
    }
    
    setLoading(true);
    
    const existingStores = JSON.parse(localStorage.getItem('userStores')) || [];
    
    if (existingStores.length > 0) {
      setShowReplaceModal(true);
      setLoading(false);
      return;
    }
    
    createNewStore();
  };

  const createNewStore = () => {
    try {
      const storeId = 'store_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      const businessDaysData = businessDaysHook.businessDays.map(day => ({
        id: day.id,
        label: day.label,
        selected: day.selected,
        closed: day.closed,
        schedule: day.closed ? 'Cerrado' : `${day.openTime} - ${day.closeTime}`,
        openTime: day.openTime,
        closeTime: day.closeTime
      }));
      
      const newStore = {
        id: storeId,
        ...storeData,
        tags: tagsHook.tags,
        businessDays: businessDaysData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem(`store_${storeId}`, JSON.stringify(newStore));
      
      const userStores = JSON.parse(localStorage.getItem('userStores')) || [];
      userStores.push(newStore);
      localStorage.setItem('userStores', JSON.stringify(userStores));
      
      localStorage.setItem(`products_${storeId}`, JSON.stringify([]));
      
      setNewStoreId(storeId);
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error('❌ Error creating store:', error);
      alert('❌ Error al crear la tienda. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleReplaceStore = () => {
    try {
      const existingStores = JSON.parse(localStorage.getItem('userStores')) || [];
      
      if (existingStores.length > 0) {
        const oldStore = existingStores[0];
        localStorage.removeItem(`store_${oldStore.id}`);
        localStorage.removeItem(`products_${oldStore.id}`);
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
    navigate('/dashboard');
  };

  const handleAddProducts = () => {
    setShowSuccessModal(false);
    navigate('/crear-producto');
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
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
          <BasicInfoSection storeData={storeData} handleChange={handleChange} />
          
          <TagSystem {...tagsHook} />
          
          <BusinessDaysSection {...businessDaysHook} />
          
          <LocationSection 
            storeData={storeData}
            addressInput={addressInput}
            setAddressInput={setAddressInput}
            toggleLocation={toggleLocation}
            searchLocation={searchLocation}
          />
          
          <ContactInfoSection storeData={storeData} handleChange={handleChange} />
          
          <SocialMediaInputs 
            storeData={storeData} 
            handleSocialMediaChange={handleSocialMediaChange} 
          />
          
          <ImageUpload 
            logoPreview={fileUploadHook.logoPreview}
            bannerPreview={fileUploadHook.bannerPreview}
            handleLogoUpload={fileUploadHook.handleLogoUpload}
            handleBannerUpload={fileUploadHook.handleBannerUpload}
            setLogoPreview={fileUploadHook.setLogoPreview}
            setBannerPreview={fileUploadHook.setBannerPreview}
            setStoreData={setStoreData}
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
              disabled={loading || !storeData.name || !storeData.description || !storeData.category || !storeData.contactEmail}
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
      </div>
    </div>
  );
}

export default CreateStorePage;