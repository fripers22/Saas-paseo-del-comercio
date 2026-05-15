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

import ImageStorageService from '@/lib/storage/ImageStorageService.js';
import formidable from 'formidable';
import fs from 'fs';
import { applyRateLimit, rateLimitConfigs } from '@/lib/security/rate-limit.js';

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

  const limit = applyRateLimit(req, res, rateLimitConfigs.upload);
  if (!limit.ok) {
    return;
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
        error: 'Error al leer el archivo subido'
      });
    }

    // Preparar opciones para el upload
    const uploadOptions = {
      fileName: `producto_${productId}_${orden}_${Date.now()}`,
      mimeType: imageFile.mimetype,
      tipoImagen: orden === 0 ? 'principal' : 'galeria',
      makePublic: true
    };

    // Subir imagen a R2 (transform on-demand en Cloudflare)
    const result = await ImageStorageService.uploadImage(
      fileBuffer,
      'productos',
      uploadOptions
    );

    // Validar resultado
    if (!result.success || !result.url) {
      // Limpiar archivo temporal
      try {
        fs.unlinkSync(imageFile.filepath);
      } catch (e) {
        console.warn('⚠️ No se pudo eliminar archivo temporal');
      }
      
      return res.status(500).json({
        success: false,
        error: 'Error al subir la imagen',
        details: result.error || 'Error desconocido'
      });
    }

    // Limpiar archivo temporal
    fs.unlinkSync(imageFile.filepath);

    // Retornar URL pública
    return res.status(200).json({
      success: true,
      url: result.url,
      key: result.key,
      size: result.size,
      message: 'Imagen subida exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/upload/producto-imagen:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error al subir la imagen',
      message: 'Error interno del servidor'
    });
  }
}
