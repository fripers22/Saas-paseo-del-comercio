import { useState } from 'react';
import { processImage } from '../../../shared/utils/imageCompression';

const LIMITS = {
  // Tamaños en bytes
  LOGO_MAX_SIZE: 2 * 1024 * 1024, // 2MB
  BANNER_MAX_SIZE: 10 * 1024 * 1024, // 10MB
  // Formatos permitidos
  ALLOWED_FORMATS: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
};

const UPLOAD_TIMEOUT_MS = 45 * 1000;

export const useFileUpload = () => {
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState('');
  const [showImageErrorModal, setShowImageErrorModal] = useState(false);
  const [imageErrorMessages, setImageErrorMessages] = useState([]);
  const [imageErrorSuggestion, setImageErrorSuggestion] = useState('');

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

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, UPLOAD_TIMEOUT_MS);

    try {
      const response = await fetch('/api/upload/image', {
        method: 'POST',
        body: formData,
        signal: controller.signal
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
      if (error?.name === 'AbortError') {
        throw new Error('La subida tardó demasiado. Intenta nuevamente con una imagen más liviana.');
      }
      console.error('Error al subir imagen:', error);
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handleImageUpload = async (e, setStoreData, type) => {
    const file = e.target.files[0];
    if (!file) return;
  
    const { ALLOWED_FORMATS, LOGO_MAX_SIZE, BANNER_MAX_SIZE } = LIMITS;
    const MAX_SIZE = type === 'logo' ? LOGO_MAX_SIZE : BANNER_MAX_SIZE;
  
    // Validar formato y tamaño
    const errors = [];
    
    if (!ALLOWED_FORMATS.includes(file.type)) {
      errors.push(`Formato no permitido: ${file.type || 'desconocido'}`);
    }
    
    if (file.size > MAX_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      const maxMB = (MAX_SIZE / (1024 * 1024)).toFixed(2);
      errors.push(`Tamaño excedido: ${sizeMB}MB (máximo ${maxMB}MB)`);
    }
  
    if (errors.length > 0) {
      // Mostrar modal de error en lugar de alert
      setImageErrorMessages([
        `📄 ${file.name}:`,
        ...errors.map(err => `  • ${err}`)
      ]);
      setImageErrorSuggestion(`✅ Formatos permitidos: JPG, PNG, WEBP, GIF\n✅ Tamaño máximo para ${type}: ${(MAX_SIZE / (1024 * 1024)).toFixed(2)}MB`);
      setShowImageErrorModal(true);
      e.target.value = '';
      return;
    }
  
    setUploading(true);
    setCompressionProgress('Comprimiendo imagen...');
  
    try {
      // Procesar imagen con compresión
      const compressedFile = await processImage(file, {
        maxWidth: type === 'logo' ? 800 : 1600,
        maxHeight: type === 'logo' ? 800 : 600,
        quality: type === 'logo' ? 0.8 : 0.75,
        tipoImagen: type,
      });
  
      setCompressionProgress('Subiendo imagen...');
  
      // Subir a storage
      const uploadResult = await uploadToStorage(compressedFile, 'tiendas', type);
  
      // Actualizar estado con URL y variantes
      setStoreData(prev => ({
        ...prev,
        [type]: uploadResult.url,
        [`${type}Data`]: uploadResult,
      }));

      // Crear preview solo cuando la subida terminó correctamente
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'logo') setLogoPreview(reader.result);
        else setBannerPreview(reader.result);
      };
      reader.readAsDataURL(compressedFile);
  
      setCompressionProgress('');
    } catch (error) {
      const errorMsg = error.message || 'Error desconocido';
      
      // Mostrar error detallado
      let detailedError = `❌ Error al subir imagen:\n\n${errorMsg}`;
      
      if (errorMsg.includes('Network') || errorMsg.includes('fetch')) {
        detailedError = `❌ Error de conexión:\n\nNo se pudo conectar al servidor. Verifica tu conexión a internet e intenta nuevamente.`;
      } else if (errorMsg.includes('size') || errorMsg.includes('Size')) {
        detailedError = `❌ Archivo demasiado grande:\n\nReduce el tamaño de la imagen e intenta nuevamente.`;
      } else if (errorMsg.includes('format') || errorMsg.includes('Format')) {
        detailedError = `❌ Formato no soportado:\n\nUsa JPG, PNG, WEBP o GIF.`;
      }
      
      alert(detailedError);
      setCompressionProgress('');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };
  
  const handleLogoUpload = (e, setStoreData) => handleImageUpload(e, setStoreData, 'logo');
  const handleBannerUpload = (e, setStoreData) => handleImageUpload(e, setStoreData, 'banner');

  return {
    logoPreview,
    setLogoPreview,
    bannerPreview,
    setBannerPreview,
    uploading,
    compressionProgress,
    handleLogoUpload,
    handleBannerUpload,
    showImageErrorModal,
    setShowImageErrorModal,
    imageErrorMessages,
    imageErrorSuggestion
  };
};