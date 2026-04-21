/**
 * =========================================
 * SERVICIO: UPLOAD DE IMÁGENES A STORAGE
 * =========================================
 * 
 * Funciones para subir imágenes de productos al storage activo
 * y obtener las URLs para guardar en la base de datos
 */

/**
 * Convierte una imagen base64 a File
 * @param {string} base64String - String base64 de la imagen
 * @param {string} filename - Nombre del archivo
 * @returns {File} Objeto File
 */
const base64ToFile = (base64String, filename) => {
  try {
    // Validar que sea base64
    if (!base64String || typeof base64String !== 'string') {
      throw new Error('Base64 inválido: no es un string');
    }
    
    if (!base64String.includes(',')) {
      throw new Error('Base64 inválido: formato incorrecto (falta separador)');
    }
    
    const arr = base64String.split(',');
    
    if (arr.length !== 2) {
      throw new Error('Base64 inválido: formato incorrecto');
    }
    
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) {
      throw new Error('Base64 inválido: no se pudo extraer MIME type');
    }
    
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    
    console.log('✅ Base64 convertido a File:', {
      filename,
      mime,
      size: u8arr.length,
      sizeKB: (u8arr.length / 1024).toFixed(2)
    });
    
    return new File([u8arr], filename, { type: mime });
  } catch (error) {
    console.error('❌ Error convirtiendo base64 a File:', error);
    throw new Error(`Error en conversión base64: ${error.message}`);
  }
};

/**
 * Sube una imagen al storage activo
 * @param {string} base64Image - Imagen en formato base64
 * @param {string} productId - ID del producto
 * @param {number} index - Índice de la imagen
 * @returns {Promise<string>} URL de la imagen en storage
 */
export const uploadImageToStorage = async (base64Image, productId, index, options = {}) => {
  try {
    // Convertir a string de forma segura
    const imageStr = typeof base64Image === 'string' ? base64Image : String(base64Image || '');
    
    // Si ya es una URL, devolverla en el formato esperado
    if (imageStr.startsWith('http://') || imageStr.startsWith('https://')) {
      console.log('🔗 Imagen ya es URL, no se requiere subir:', imageStr.substring(0, 50) + '...');
      return {
        url_imagen: imageStr,
        url_thumb: null,
        url_medium: null,
        url_large: imageStr,
        variantes: null,
        processed: false
      };
    }
    
    // Convertir base64 a File
    const filename = `producto_${productId}_${index}_${Date.now()}.jpg`;
    const file = base64ToFile(imageStr, filename);
    
    // Crear FormData
    const formData = new FormData();
    formData.append('image', file);
    formData.append('productId', productId);
    formData.append('orden', index);
    
    console.log('📤 Enviando FormData:', {
      filename,
      fileSize: file.size,
      fileType: file.type,
      productId,
      orden: index
    });
    
    // Llamar al endpoint de upload
    const response = await fetch('/api/upload/producto-imagen', {
      method: 'POST',
      body: formData,
      signal: options.signal
    });
    
    const data = await response.json();
    
    console.log('📡 Respuesta del servidor:', {
      ok: response.ok,
      status: response.status,
      success: data.success,
      hasUrl: !!data.url,
      error: data.error,
      details: data.details
    });
    
    // ❌ Verificar si hubo error en el backend
    if (!response.ok || !data.success || !data.url) {
      const errorMsg = data.error || data.details || data.reason || 'Error desconocido al subir imagen';
      console.error('❌ Error en respuesta del servidor:', {
        status: response.status,
        data: data,
        errorMsg: errorMsg
      });
      throw new Error(errorMsg);
    }
    
    // ✅ Retornar objeto completo con variantes
    return {
      url_imagen: data.url, // URL principal (large)
      url_thumb: data.url_thumb || null,
      url_medium: data.url_medium || null,
      url_large: data.url_large || data.url,
      variantes: data.variants || null,
      processed: data.processed || false
    };
    
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error;
    }
    console.error('Error al subir imagen:', error);
    throw error;
  }
};

/**
 * Sube múltiples imágenes al storage activo
 * @param {Array<string>} base64Images - Array de imágenes en base64
 * @param {string} productId - ID del producto
 * @param {string} productName - Nombre del producto para el alt_text
 * @returns {Promise<Array<Object>>} Array de objetos con URLs y metadata
 */
export const uploadMultipleImages = async (base64Images, productId, productName = 'producto', originalImages = [], options = {}) => {
  try {
    console.log('🖼️ [uploadMultipleImages] Iniciando con:', {
      total: base64Images?.length || 0,
      productId,
      productName,
      // 🆕 Información sobre datos originales
      tieneOrigenales: originalImages?.length > 0,
      cantidadOrigenales: originalImages?.length || 0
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
    
    // 🆕 Helper: Buscar imagen original que corresponde a una URL
    // Compara las URLs de diferentes propiedades para encontrar la imagen original
    const findOriginalImage = (currentImage) => {
      if (!originalImages?.length) return null;
      
      // Extraer URL de proxy si es necesario
      let searchUrl = currentImage;
      if (typeof currentImage === 'string' && currentImage.startsWith('/api/images/proxy?url=')) {
        try {
          const urlParam = new URL(currentImage, typeof window !== 'undefined' ? window.location.origin : '').searchParams.get('url');
          searchUrl = decodeURIComponent(urlParam || currentImage);
        } catch (error) {
          console.warn('⚠️ No se pudo extraer URL del proxy:', error);
        }
      }
      
      // Buscar en originalImages por coincidencia de URL
      return originalImages.find(orig => {
        if (typeof orig === 'object' && orig !== null) {
          // Comparar con cada propiedad de URL
          const urlsToCheck = [orig.url_imagen, orig.url_medium, orig.url_large, orig.url_thumb];
          return urlsToCheck.some(url => url && (
            url === searchUrl || 
            url.includes(typeof searchUrl === 'string' ? searchUrl.split('/').pop() || '' : '') ||
            (typeof searchUrl === 'string' && searchUrl.includes(typeof url === 'string' ? url.split('/').pop() || '' : ''))
          ));
        }
        return false;
      });
    };

    const normalizeVariantes = (variantes) => {
      if (!variantes) return null;
      if (typeof variantes === 'string') {
        try {
          return JSON.parse(variantes);
        } catch {
          return null;
        }
      }
      return typeof variantes === 'object' ? variantes : null;
    };
    
    // ✅ Procesar imágenes: Si es URL existente, mantenerla; si es nueva, subirla
    const uploadPromises = validImages.map(async (image, index) => {
      // Si ya es una URL (http, https, o proxy local), retornar el objeto completo SIN RESUBIR
      const isExistingUrl = typeof image === 'string' && 
        (image.startsWith('http') || image.startsWith('/api/images/proxy'));
      
      if (isExistingUrl) {
        console.log(`♻️ [uploadMultipleImages] Imagen ${index} ya existe, no resubir:`, image.substring(0, 80));
        
        // Si es URL de proxy, extraer la URL original
        let originalUrl = image;
        if (typeof image === 'string' && image.startsWith('/api/images/proxy?url=')) {
          try {
            const urlParam = new URL(image, typeof window !== 'undefined' ? window.location.origin : '').searchParams.get('url');
            originalUrl = decodeURIComponent(urlParam || image);
            console.log(`🔓 [uploadMultipleImages] URL extraída del proxy:`, originalUrl.substring(0, 80));
          } catch (error) {
            console.warn('⚠️ No se pudo extraer URL del Proxy, usando original:', error);
          }
        }
        
        // 🆕 Buscar imagen original para obtener sus variantes
        const originalImageData = findOriginalImage(image);
        if (originalImageData) {
          console.log(`🔍 [uploadMultipleImages] Encontrado dato original con variantes para imagen ${index}`);
          const variantesNormalizadas = normalizeVariantes(originalImageData.variantes);

          // ✅ Devolver imagen con sus variantes originales
          return {
            // Usar URL canónica de BD para evitar borrar/recrear por mismatch de variante mostrada
            url_imagen: originalImageData.url_imagen || originalUrl,
            ...(originalImageData.url_thumb && { url_thumb: originalImageData.url_thumb }),
            ...(originalImageData.url_medium && { url_medium: originalImageData.url_medium }),
            ...(originalImageData.url_large && { url_large: originalImageData.url_large }),
            ...(variantesNormalizadas && { variantes: variantesNormalizadas }),
            processed: false
          };
        }
        
        // Si no encontramos datos originales, solo devolver URL principal
        console.log(`⚠️ [uploadMultipleImages] No se encontraron datos originales para imagen ${index}`);
        return {
          url_imagen: originalUrl,
          processed: false
        };
      }
      
      if (image?.url_imagen) {
        console.log(`♻️ [uploadMultipleImages] Imagen ${index} es objeto con URL, no resubir`);
        const variantesNormalizadas = normalizeVariantes(image.variantes);

        // ✅ IMPORTANTE: Solo retornar url_imagen, sin forzar variantes a null
        // Esto permite que el backend preserve las variantes existentes en la BD
        return {
          url_imagen: image.url_imagen,
          ...(image.url_thumb && { url_thumb: image.url_thumb }),
          ...(image.url_medium && { url_medium: image.url_medium }),
          ...(image.url_large && { url_large: image.url_large }),
          ...(variantesNormalizadas && { variantes: variantesNormalizadas }),
          processed: image.processed || false
        };
      }
      
      // Si es base64 o File, subirla (retornará objeto con variantes)
      console.log(`📤 [uploadMultipleImages] Imagen ${index} es nueva, subiéndola...`);
      return await uploadImageToStorage(image, productId, index, options);
    });
    
    const uploadResults = await Promise.all(uploadPromises);
    
    console.log('✅ [uploadMultipleImages] Resultados obtenidos:', uploadResults);
    
    // ✅ Retornar array de objetos SOLO con las variantes que realmente existen
    // 🔴 IMPORTANTE: NO INCLUIR CAMPOS QUE SON NULL
    // Si una variante es null, no la incluimos en el payload
    // Así el backend NO intenta actualizar BD con null, preservando lo que ya existe
    const imagenesConMetadata = uploadResults.map((result, index) => {
      const imageMetadata = {
        url_imagen: result.url_imagen,
        tipo_imagen: index === 0 ? 'principal' : 'galeria',
        orden: index + 1,
        alt_text: `Imagen ${index + 1} de ${productName}`,
        activa: true,
        processed: result.processed || false
      };
      
      // ✅ SOLO incluir variantes si existen (no null)
      if (result.url_thumb) imageMetadata.url_thumb = result.url_thumb;
      if (result.url_medium) imageMetadata.url_medium = result.url_medium;
      if (result.url_large) imageMetadata.url_large = result.url_large;
      if (result.variantes) imageMetadata.variantes = result.variantes;
      
      return imageMetadata;
    });
    
    console.log('📤 [uploadMultipleImages] Retornando metadata (SOLO campos con valor):', imagenesConMetadata);
    
    return imagenesConMetadata;
    
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error;
    }
    console.error('Error al subir múltiples imágenes:', error);
    throw error;
  }
};

/**
 * Función temporal para desarrollo (retorna URLs de placeholder)
 * TODO: Reemplazar con uploadMultipleImages cuando storage esté configurado
 */
export const mockUploadImages = async (base64Images, productId) => {
  // Simular delay de subida
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Retornar estructura como si hubieran subido a storage
  return base64Images.map((image, index) => ({
    url_imagen: `https://placeholder.com/producto_${productId}_${index}.jpg`,
    tipo_imagen: index === 0 ? 'principal' : 'galeria',
    orden: index,
    alt_text: `Imagen ${index + 1} del producto`,
    activa: true
  }));
};

export default {
  uploadImageToStorage,
  uploadMultipleImages,
  mockUploadImages
};
