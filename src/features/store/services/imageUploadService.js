/**
 * =========================================
 * SERVICIO: UPLOAD DE IMÁGENES A CONTABO S3
 * =========================================
 * 
 * Funciones para subir imágenes de productos a Contabo S3
 * y obtener las URLs para guardar en la base de datos
 */

/**
 * Convierte una imagen base64 a File
 * @param {string} base64String - String base64 de la imagen
 * @param {string} filename - Nombre del archivo
 * @returns {File} Objeto File
 */
const base64ToFile = (base64String, filename) => {
  const arr = base64String.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  
  return new File([u8arr], filename, { type: mime });
};

/**
 * Sube una imagen a Contabo S3
 * @param {string} base64Image - Imagen en formato base64
 * @param {string} productId - ID del producto
 * @param {number} index - Índice de la imagen
 * @returns {Promise<string>} URL de la imagen en Contabo
 */
export const uploadImageToContabo = async (base64Image, productId, index) => {
  try {
    // Si ya es una URL, devolverla directamente
    if (base64Image.startsWith('http://') || base64Image.startsWith('https://')) {
      console.log('🔗 Imagen ya es URL, no se requiere subir:', base64Image.substring(0, 50) + '...');
      return base64Image;
    }
    
    // Convertir base64 a File
    const filename = `producto_${productId}_${index}_${Date.now()}.jpg`;
    const file = base64ToFile(base64Image, filename);
    
    // Crear FormData
    const formData = new FormData();
    formData.append('image', file);
    formData.append('productId', productId);
    formData.append('orden', index);
    
    // Llamar al endpoint de upload
    const response = await fetch('/api/upload/producto-imagen', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Error al subir imagen a Contabo');
    }
    
    const data = await response.json();
    return data.url; // URL de Contabo
    
  } catch (error) {
    console.error('Error al subir imagen:', error);
    throw error;
  }
};

/**
 * Sube múltiples imágenes a Contabo
 * @param {Array<string>} base64Images - Array de imágenes en base64
 * @param {string} productId - ID del producto
 * @param {string} productName - Nombre del producto para el alt_text
 * @returns {Promise<Array<Object>>} Array de objetos con URLs y metadata
 */
export const uploadMultipleImages = async (base64Images, productId, productName = 'producto') => {
  try {
    console.log('🖼️ [uploadMultipleImages] Iniciando con:', {
      total: base64Images?.length || 0,
      productId,
      productName
    });
    
    // Filtrar imágenes nulas o indefinidas
    const validImages = base64Images.filter(img => img != null && img !== '');
    
    console.log('✅ [uploadMultipleImages] Imágenes válidas después de filtrar:', validImages.length);
    console.log('📋 [uploadMultipleImages] Tipos de imágenes:', validImages.map((img, i) => ({
      index: i,
      tipo: typeof img === 'string' && img.startsWith('http') ? 'URL existente' : 
            typeof img === 'string' && img.startsWith('data:') ? 'Base64' : 
            img?.url_imagen ? 'Objeto con URL' : 'Desconocido',
      preview: typeof img === 'string' ? img.substring(0, 50) : img?.url_imagen?.substring(0, 50)
    })));
    
    if (validImages.length === 0) {
      console.log('⚠️ No hay imágenes válidas para subir');
      return [];
    }
    
    const uploadPromises = validImages.map((image, index) => 
      uploadImageToContabo(image, productId, index)
    );
    
    const urls = await Promise.all(uploadPromises);
    
    console.log('✅ [uploadMultipleImages] URLs obtenidas:', urls);
    
    // Retornar array de objetos con la estructura para la BD
    const imagenesConMetadata = urls.map((url, index) => ({
      url_imagen: url,
      tipo_imagen: index === 0 ? 'principal' : 'galeria',
      orden: index + 1, // Empezar en 1, no en 0
      alt_text: `Imagen ${index + 1} de ${productName}`,
      activa: true
    }));
    
    console.log('📤 [uploadMultipleImages] Retornando metadata:', imagenesConMetadata);
    
    return imagenesConMetadata;
    
  } catch (error) {
    console.error('Error al subir múltiples imágenes:', error);
    throw error;
  }
};

/**
 * Función temporal para desarrollo (retorna URLs de placeholder)
 * TODO: Reemplazar con uploadMultipleImages cuando Contabo esté configurado
 */
export const mockUploadImages = async (base64Images, productId) => {
  // Simular delay de subida
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Retornar estructura como si hubieran subido a Contabo
  return base64Images.map((image, index) => ({
    url_imagen: `https://placeholder.com/producto_${productId}_${index}.jpg`,
    tipo_imagen: index === 0 ? 'principal' : 'galeria',
    orden: index,
    alt_text: `Imagen ${index + 1} del producto`,
    activa: true
  }));
};

export default {
  uploadImageToContabo,
  uploadMultipleImages,
  mockUploadImages
};
