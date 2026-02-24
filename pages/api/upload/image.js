/**
 * API Route: Subir imagen a storage activo
 * POST /api/upload/image
 */

import { IncomingForm } from 'formidable';
import fs from 'fs';

// Importar servicio de imágenes (instancia singleton)
import ImageStorageService from '../../../lib/storage/ImageStorageService.js';

const SIZE_LIMITS = {
  logo: 2 * 1024 * 1024,
  icono: 3 * 1024 * 1024,
  principal: 3 * 1024 * 1024,
  producto: 5 * 1024 * 1024,
  banner: 6 * 1024 * 1024,
  fondo: 6 * 1024 * 1024,
  default: 5 * 1024 * 1024,
};

function getSizeLimit(tipoImagen) {
  if (!tipoImagen) return SIZE_LIMITS.default;
  const tipo = String(tipoImagen).toLowerCase();
  return SIZE_LIMITS[tipo] || SIZE_LIMITS.default;
}

// Configuración para desactivar bodyParser (necesario para formidable)
export const config = {
  api: {
    bodyParser: false,
  },
};

/**
 * Parsear form-data con formidable
 */
function parseForm(req) {
  return new Promise((resolve, reject) => {
    const form = new IncomingForm({
      maxFileSize: 5 * 1024 * 1024, // 5MB
      keepExtensions: true,
    });

    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      resolve({ fields, files });
    });
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Parsear formulario
    const { fields, files } = await parseForm(req);
    
    const file = files.image?.[0] || files.image;
    const folder = fields.folder?.[0] || fields.folder || 'tiendas';
    const tipoImagen = fields.tipoImagen?.[0] || fields.tipoImagen || 'default';

    if (!file) {
      return res.status(400).json({ 
        success: false, 
        error: 'No se encontró ningún archivo' 
      });
    }

    // Leer archivo
    const fileBuffer = fs.readFileSync(file.filepath);
    
    // Validar tamaño antes de procesar (según tipo)
    const sizeLimit = getSizeLimit(tipoImagen);
    if (fileBuffer.length > sizeLimit) {
      fs.unlinkSync(file.filepath);
      const limitMB = (sizeLimit / 1024 / 1024).toFixed(1);
      const sizeMB = (fileBuffer.length / 1024 / 1024).toFixed(2);
      return res.status(413).json({
        success: false,
        error: `Archivo demasiado grande: ${sizeMB}MB (máximo ${limitMB}MB para tipo "${tipoImagen}")`
      });
    }
    
    // Crear objeto File-like para el servicio
    const fileObject = {
      buffer: fileBuffer,
      originalname: file.originalFilename || file.newFilename,
      mimetype: file.mimetype,
      size: fileBuffer.length
    };
    
    // 🆕 Subir con variantes (thumb, medium, large)
    const result = await ImageStorageService.uploadImageWithVariants(fileObject, folder, {
      fileName: file.originalFilename || file.newFilename,
      mimeType: file.mimetype,
      tipoImagen: 'principal' // Tipo de imagen por defecto
    });

    // Limpiar archivo temporal
    fs.unlinkSync(file.filepath);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error
      });
    }

    return res.status(200).json({
      success: true,
      url: result.url,
      key: result.key,
      fileName: result.fileName,
      size: result.size,
      // 🆕 Agregar URLs de variantes generadas
      processed: result.processed || false,
      variants: result.variants || null,
      url_thumb: result.variants?.thumb?.url || null,
      url_medium: result.variants?.medium?.url || null,
      url_large: result.variants?.large?.url || null,
      stats: result.stats || null
    });

  } catch (error) {
    console.error('❌ Error al subir imagen:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
