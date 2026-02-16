import { useState } from 'react';

export const useFileUpload = () => {
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  const [uploading, setUploading] = useState(false);

  /**
   * Sube imagen a Contabo S3 mediante API
   * @returns {Object} Resultado con URL y variantes (url_thumb, url_medium, url_large)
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

      // 🆕 Retornar objeto completo con variantes
      return {
        url: result.url,
        url_thumb: result.url_thumb || null,
        url_medium: result.url_medium || null,
        url_large: result.url_large || null,
        variants: result.variants || null,
        processed: result.processed || false
      };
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
        const uploadResult = await uploadToContabo(file, 'tiendas');
        
        // 🆕 Guardar objeto completo con variantes, NO solo URL
        setStoreData(prev => ({
          ...prev,
          logo: uploadResult.url, // URL principal para visualización
          logoData: uploadResult // Objeto completo con variantes para guardado en BD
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
        const uploadResult = await uploadToContabo(file, 'tiendas');
        
        // 🆕 Guardar objeto completo con variantes, NO solo URL
        setStoreData(prev => ({
          ...prev,
          banner: uploadResult.url, // URL principal para visualización
          bannerData: uploadResult // Objeto completo con variantes para guardado en BD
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