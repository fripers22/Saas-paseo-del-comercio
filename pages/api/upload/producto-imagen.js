/**
 * =========================================
 * API ROUTE: /api/upload/producto-imagen
 * =========================================
 * 
 * Endpoint para subir imágenes de productos a Contabo S3
 * 
 * @method POST
 * @auth Required
 */

import imageStorageService from '../../../backend/contabo_images/service.js';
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

    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(imageFile.mimetype)) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de archivo no permitido. Solo se aceptan imágenes (JPEG, PNG, WebP, GIF)'
      });
    }

    // Leer el archivo
    const fileBuffer = fs.readFileSync(imageFile.filepath);

    // Preparar opciones para el upload
    const uploadOptions = {
      fileName: `producto_${productId}_${orden}_${Date.now()}`,
      mimeType: imageFile.mimetype,
      makePublic: true // Hacer imagen pública
    };

    // Subir a Contabo S3
    const result = await imageStorageService.uploadImage(
      fileBuffer,
      'productos', // Carpeta
      uploadOptions
    );
    
    console.log('📦 Resultado de imageStorageService.uploadImage:');
    console.log('  result:', result);
    console.log('  result.url:', result.url);
    console.log('  result.key:', result.key);
    console.log('  result.size:', result.size);

    // Limpiar archivo temporal
    fs.unlinkSync(imageFile.filepath);

    // Retornar URL pública (el servicio devuelve 'url', no 'publicUrl')
    const response = {
      success: true,
      url: result.url, // Usar result.url en lugar de result.publicUrl
      key: result.key,
      size: result.size,
      message: 'Imagen subida exitosamente'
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
