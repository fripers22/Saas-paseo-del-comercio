/**
 * API Route: Subir imagen para Equipo de Marketing
 * POST /api/equipo-marketing/upload-image
 *
 * Recibe: FormData con imagen
 * Retorna: { success, url, url_medium, url_thumb, url_large, key, error }
 */

import { IncomingForm } from 'formidable';
import fs from 'fs';
import ImageStorageService from '@/lib/storage/ImageStorageService';

// Desactivar bodyParser para formidable
export const config = {
  api: {
    bodyParser: false,
  },
};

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
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido' 
    });
  }

  try {
    const { fields, files } = await parseForm(req);
    
    // Obtener archivo
    const file = files.image?.[0] || files.image;
    if (!file) {
      return res.status(400).json({ 
        success: false, 
        error: 'No se encontró imagen' 
      });
    }

    // Leer buffer
    const fileBuffer = fs.readFileSync(file.filepath);
    
    // Validar tamaño
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (fileBuffer.length > maxSize) {
      fs.unlinkSync(file.filepath);
      return res.status(413).json({
        success: false,
        error: `Archivo muy grande. Máximo 5MB`
      });
    }

    // Crear objeto File
    const fileObject = {
      buffer: fileBuffer,
      originalname: file.originalFilename || file.newFilename,
      mimetype: file.mimetype,
      size: fileBuffer.length
    };

    // ✅ Subir a Cloudflare R2 con variantes
    const result = await ImageStorageService.uploadImageWithVariants(
      fileObject, 
      'equipo_marketing',  // Carpeta específica en R2
      {
        fileName: file.originalFilename || file.newFilename,
        mimeType: file.mimetype,
        tipoImagen: 'principal'
      }
    );

    // Limpiar archivo temporal
    fs.unlinkSync(file.filepath);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || 'Error al procesar imagen'
      });
    }

    // ✅ Retornar URL pública
    return res.status(200).json({
      success: true,
      url: result.url,                    // URL principal
      url_medium: result.url_medium || result.url,  // Para guardar en BD
      url_thumb: result.url_thumb,        // Para listados (150x150)
      url_large: result.url_large,        // Para vista grande (1000x1000)
      key: result.key,                    // Key para eliminar después
      processed: result.processed || false,
      variants: result.variants || null
    });

  } catch (error) {
    console.error('❌ Error al subir imagen a Equipo Marketing:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Error interno del servidor'
    });
  }
}
