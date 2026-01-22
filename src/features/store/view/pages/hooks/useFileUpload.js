import { useState } from 'react';

export const useFileUpload = () => {
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  const [uploading, setUploading] = useState(false);

  /**
   * Sube imagen a Contabo S3 mediante API
   */
  const uploadToContabo = async (file, folder = 'tiendas') => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);

    try {
      const response = await fetch('/api/upload/image', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Error al subir imagen');
      }

      return result.url;
    } catch (error) {
      console.error('Error al subir a Contabo:', error);
      throw error;
    }
  };

  const handleLogoUpload = async (e, setStoreData) => {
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

      try {
        setUploading(true);
        
        // Crear preview local
        const reader = new FileReader();
        reader.onloadend = () => {
          setLogoPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Subir a Contabo S3
        const contaboUrl = await uploadToContabo(file, 'tiendas');
        
        // Guardar URL de Contabo en storeData
        setStoreData(prev => ({
          ...prev,
          logo: contaboUrl
        }));
      } catch (error) {
        alert('❌ Error al subir el logo. Intenta nuevamente.');
        console.error(error);
      } finally {
        setUploading(false);
      }
    }
  };

  const handleBannerUpload = async (e, setStoreData) => {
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

      try {
        setUploading(true);
        
        // Crear preview local
        const reader = new FileReader();
        reader.onloadend = () => {
          setBannerPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Subir a Contabo S3
        const contaboUrl = await uploadToContabo(file, 'tiendas');
        
        // Guardar URL de Contabo en storeData
        setStoreData(prev => ({
          ...prev,
          banner: contaboUrl
        }));
      } catch (error) {
        alert('❌ Error al subir el banner. Intenta nuevamente.');
        console.error(error);
      } finally {
        setUploading(false);
      }
    }
  };

  return {
    logoPreview,
    setLogoPreview,
    bannerPreview,
    setBannerPreview,
    uploading,
    handleLogoUpload,
    handleBannerUpload
  };
};