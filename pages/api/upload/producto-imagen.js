/**
 * =========================================
 * API ROUTE: /api/upload/producto-imagen
 * =========================================
 * 
 * Endpoint para subir imágenes de productos al storage activo
 * 
 * @method POST
 * @auth Required
 */

import ImageStorageService from '../../../lib/storage/ImageStorageService.js';
import formidable from 'formidable';
import fs from 'fs';

// Configuración para Next.js
export const config = {
  api: {
    bodyParser: false, // Desactivar el body parser por defecto de Next.js
  },
};

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido. Use POST' 
    });
  }

  try {
    // Parsear el formulario con formidable
    const form = formidable({
      maxFileSize: 5 * 1024 * 1024, // 5MB
      keepExtensions: true,
    });

    const [fields, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        resolve([fields, files]);
      });
    });

    // Validar que se recibió un archivo
    if (!files.image || !files.image[0]) {
      return res.status(400).json({
        success: false,
        error: 'No se recibió ninguna imagen'
      });
    }

    const imageFile = files.image[0];
    const productId = fields.productId ? fields.productId[0] : 'temp';
    const orden = fields.orden ? parseInt(fields.orden[0]) : 0;

    console.log('📦 Archivo recibido:', {
      originalFilename: imageFile.originalFilename,
      mimetype: imageFile.mimetype,
      size: imageFile.size,
      filepath: imageFile.filepath
    });

    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(imageFile.mimetype)) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de archivo no permitido. Solo se aceptan imágenes (JPEG, PNG, WebP, GIF)'
      });
    }

    // ✅ Leer el archivo del disco temporal
    let fileBuffer;
    try {
      if (!fs.existsSync(imageFile.filepath)) {
        throw new Error(`Archivo temporal no existe: ${imageFile.filepath}`);
      }
      fileBuffer = fs.readFileSync(imageFile.filepath);
      console.log('✅ Buffer leído correctamente:', {
        length: fileBuffer.length,
        isBuffer: Buffer.isBuffer(fileBuffer),
        sizeKB: (fileBuffer.length / 1024).toFixed(2)
      });
    } catch (readError) {
      console.error('❌ Error leyendo archivo:', readError);
      return res.status(500).json({
        success: false,
        error: 'Error al leer el archivo subido',
        details: readError.message
      });
    }

    // Preparar opciones para el upload CON VARIANTES
    const uploadOptions = {
      fileName: `producto_${productId}_${orden}_${Date.now()}`,
      mimeType: imageFile.mimetype,
      tipoImagen: orden === 0 ? 'principal' : 'galeria',
      makePublic: true // Hacer imagen pública
    };

    console.log('📤 Intentando subir buffer:', {
      bufferIsValid: Buffer.isBuffer(fileBuffer),
      bufferSize: fileBuffer.length,
      options: uploadOptions
    });

    // ✅ INTENTAR subir con variantes - PASAR DIRECTAMENTE EL BUFFER
    let result = await ImageStorageService.uploadImageWithVariants(
      fileBuffer,  // 👈 Pasar el Buffer directamente (no como objeto)
      'productos',
      uploadOptions
    );
    
    console.log('📦 Resultado de imageStorageService.uploadImageWithVariants:');
    console.log('  result.processed:', result.processed);
    console.log('  result.success:', result.success);
    console.log('  result.url:', result.url);
    console.log('  result.error:', result.error);

    // ❌ Si falló con variantes, INTENTAR subir sin procesamiento (método simple)
    if (!result.success || !result.url) {
      console.warn('⚠️ Fallo con variantes, intentando método simple sin procesamiento...');
      console.warn('⚠️ Razón del fallo:', result.error || result.reason);
      
      try {
        // Fallback: Subir imagen original SIN procesar variantes
        result = await ImageStorageService.uploadImage(
          fileBuffer,
          'productos',
          uploadOptions
        );
        
        console.log('📦 Resultado de uploadImage (fallback):');
        console.log('  result.success:', result.success);
        console.log('  result.url:', result.url);
        
        if (!result.success || !result.url) {
          throw new Error(result.error || 'Fallo al subir imagen incluso sin procesamiento');
        }
        
        // Convertir respuesta simple a formato esperado
        result = {
          ...result,
          processed: false,
          variants: null,
          url_thumb: null,
          url_medium: null,
          url_large: result.url,
          stats: null
        };
        
        console.log('✅ Imagen subida exitosamente SIN variantes (fallback)');
      } catch (fallbackError) {
        console.error('❌ Error en fallback:', fallbackError);
        
        // Limpiar archivo temporal
        try {
          fs.unlinkSync(imageFile.filepath);
        } catch (e) {
          console.warn('⚠️ No se pudo eliminar archivo temporal');
        }
        
        return res.status(500).json({
          success: false,
          error: 'Error al subir la imagen',
          details: fallbackError.message,
          originalError: result.error,
          reason: result.reason
        });
      }
    }

    // Limpiar archivo temporal
    fs.unlinkSync(imageFile.filepath);

    // Retornar URL pública Y variantes para guardar en BD
    const response = {
      success: true,
      url: result.url, // URL de la variante "large" (original)
      key: result.key,
      size: result.stats?.originalSize || result.size,
      
      // ✅ VARIANTES PARA BD (thumb, medium, large)
      variants: result.variants || null,
      url_thumb: result.variants?.thumb?.url || null,
      url_medium: result.variants?.medium?.url || null,
      url_large: result.variants?.large?.url || null,
      
      // Información adicional
      processed: result.processed || false,
      stats: result.stats || null,
      message: 'Imagen subida exitosamente con variantes'
    };
    
    console.log('✅ Respuesta que se envía al cliente:', response);
    return res.status(200).json(response);

  } catch (error) {
    console.error('❌ Error en /api/upload/producto-imagen:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error al subir la imagen',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
