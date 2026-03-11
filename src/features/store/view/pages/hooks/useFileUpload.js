import { useState } from 'react';
import { processImage, validateImageFile } from '../../../../../shared/utils/imageCompression';

export const useFileUpload = () => {
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState('');

  /**
  * Sube imagen a storage mediante API
   * @param {File} file - Archivo a subir
   * @param {string} folder - Carpeta destino
   * @param {string} tipoImagen - Tipo de imagen (logo, producto, banner, etc.)
   * @returns {Object} Resultado con URL y variantes (url_thumb, url_medium, url_large)
   */
  const uploadToStorage = async (file, folder = 'tiendas', tipoImagen = 'default') => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);
    formData.append('tipoImagen', tipoImagen);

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
      console.error('Error al subir imagen:', error);
      throw error;
    }
  };

  const handleLogoUpload = async (e, setStoreData) => {
    const file = e.target.files[0];
    if (file) {
      try {
        // 1. Validar archivo inicial
        const validation = validateImageFile(file, 'logo');
        if (!validation.valid) {
          alert(`⚠️ ${validation.error}`);
          return;
        }

        setUploading(true);
        setCompressionProgress('Comprimiendo imagen...');

        // 2. Comprimir imagen antes de subir
        console.log('📦 Inicio compresión de logo:', `${(file.size / 1024 / 1024).toFixed(2)}MB`);
        const compressedFile = await processImage(file, {
          maxWidth: 800,
          maxHeight: 800,
          quality: 0.8,
          tipoImagen: 'logo'
        });

        console.log('✅ Logo comprimido:', `${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`);
        setCompressionProgress('Subiendo imagen...');

        // 3. Crear preview local del archivo comprimido
        const reader = new FileReader();
        reader.onloadend = () => {
          setLogoPreview(reader.result);
        };
        reader.readAsDataURL(compressedFile);

        // 4. Subir al storage activo
        const uploadResult = await uploadToStorage(compressedFile, 'tiendas', 'logo');

        // 5. Guardar objeto completo con variantes, NO solo URL
        setStoreData(prev => ({
          ...prev,
          logo: uploadResult.url,
          logoData: uploadResult
        }));

        setCompressionProgress('');
        console.log('✅ Logo subido exitosamente');
      } catch (error) {
        const errorMsg = error.message || 'Error desconocido';
        alert(`❌ Error: ${errorMsg}`);
        console.error('❌ Error al procesar logo:', error);
        setCompressionProgress('');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleBannerUpload = async (e, setStoreData) => {
    const file = e.target.files[0];
    if (file) {
      try {
        // 1. Validar archivo inicial
        const validation = validateImageFile(file, 'banner');
        if (!validation.valid) {
          alert(`⚠️ ${validation.error}`);
          return;
        }

        setUploading(true);
        setCompressionProgress('Comprimiendo banner...');

        // 2. Comprimir imagen antes de subir
        console.log('📦 Inicio compresión de banner:', `${(file.size / 1024 / 1024).toFixed(2)}MB`);
        const compressedFile = await processImage(file, {
          maxWidth: 1600,
          maxHeight: 600,
          quality: 0.75,
          tipoImagen: 'banner'
        });

        console.log('✅ Banner comprimido:', `${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`);
        setCompressionProgress('Subiendo banner...');

        // 3. Crear preview local del archivo comprimido
        const reader = new FileReader();
        reader.onloadend = () => {
          setBannerPreview(reader.result);
        };
        reader.readAsDataURL(compressedFile);

        // 4. Subir al storage activo
        const uploadResult = await uploadToStorage(compressedFile, 'tiendas', 'banner');

        // 5. Guardar objeto completo con variantes, NO solo URL
        setStoreData(prev => ({
          ...prev,
          banner: uploadResult.url,
          bannerData: uploadResult
        }));

        setCompressionProgress('');
        console.log('✅ Banner subido exitosamente');
      } catch (error) {
        const errorMsg = error.message || 'Error desconocido';
        alert(`❌ Error: ${errorMsg}`);
        console.error('❌ Error al procesar banner:', error);
        setCompressionProgress('');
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
    compressionProgress,
    handleLogoUpload,
    handleBannerUpload
  };
};