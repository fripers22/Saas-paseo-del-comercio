/**
 * =========================================
 * API ROUTE: UPLOAD IMAGEN
 * =========================================
 * 
 * Endpoint para subir imágenes al storage activo y guardar en Supabase
 * 
 * POST /api/imagenes/upload
 * 
 * Body (FormData):
 *   - file: File (imagen)
 *   - folder: string ('productos' | 'tiendas' | 'plazoletas' | etc)
 *   - metadata: JSON string con datos adicionales
 */

import ImageStorageService from '../../../lib/storage/ImageStorageService.js';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config';
import formidable from 'formidable';
import fs from 'fs';

// Desactivar el parser de body por defecto de Next.js
export const config = {
  api: {
    bodyParser: false,
  },
};

// Helper para parsear FormData
function parseForm(req) {
  return new Promise((resolve, reject) => {
    const form = formidable({ multiples: false });
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido. Usa POST.' 
    });
  }

  try {
    // Parsear el formulario
    const { fields, files } = await parseForm(req);
    
    const uploadedFile = files.file;
    const folder = fields.folder?.[0] || fields.folder || 'uploads';
    const metadataStr = fields.metadata?.[0] || fields.metadata || '{}';
    
    if (!uploadedFile) {
      return res.status(400).json({ 
        success: false, 
        error: 'No se recibió ningún archivo' 
      });
    }

    // Leer el archivo
    const fileBuffer = fs.readFileSync(uploadedFile[0].filepath);
    const fileName = uploadedFile[0].originalFilename || 'upload';
    const mimeType = uploadedFile[0].mimetype || 'application/octet-stream';

    // Crear objeto File-like para el servicio
    const fileObject = {
      buffer: fileBuffer,
      originalname: fileName,
      mimetype: mimeType,
      size: fileBuffer.length
    };

    const metadata = JSON.parse(metadataStr);

    // PASO 1: Subir al storage activo con variantes
    const uploadResult = await ImageStorageService.uploadImageWithVariants(fileObject, folder, {
      tipoImagen: metadata.tipo || 'principal',
      fileName,
      mimeType
    });

    if (!uploadResult.success) {
      return res.status(500).json({
        success: false,
        error: `Error al subir imagen: ${uploadResult.error}`
      });
    }

    // PASO 2: Guardar en Supabase
    
    // Determinar tabla según carpeta
    const tableMap = {
      productos: 'imagen_productos',
      tiendas: 'imagen_tienda',
      plazoletas: 'imagen_plazoleta',
      usuarios: 'imagen_usuario',
      categorias: 'imagen_categoria'
    };

    const tableName = tableMap[folder];
    
    // Si no hay tabla O no hay id_ubicacion, solo devolver resultado de storage
    if (!tableName || !metadata.id_ubicacion) {
      return res.status(200).json({
        success: true,
        url: uploadResult.url,
        url_thumb: uploadResult.variants?.thumb?.url || null,
        url_medium: uploadResult.variants?.medium?.url || null,
        url_large: uploadResult.variants?.large?.url || null,
        variantes: uploadResult.variants || null,
        storage: uploadResult,
        supabase: null,
        message: 'Imagen subida al storage activo (sin guardar en Supabase por falta de id_ubicacion)'
      });
    }

    // Guardar en Supabase usando Admin client (bypasea RLS)
    const insertData = {
      id_ubicacion: metadata.id_ubicacion,
      url_imagen: uploadResult.url,
      url_thumb: uploadResult.variants?.thumb?.url || null,
      url_medium: uploadResult.variants?.medium?.url || null,
      url_large: uploadResult.variants?.large?.url || null,
      variantes: uploadResult.variants || null,
      tipo_imagen: metadata.tipo || 'principal',
      orden: metadata.orden || 1,
      activa: metadata.activa !== undefined ? metadata.activa : true,
      alt_text: metadata.alt_text || ''
    };
    
    const { data, error: supabaseError } = await supabaseAdmin
      .from(tableName)
      .insert(insertData)
      .select()
      .single();

    if (supabaseError) {
      return res.status(500).json({
        success: false,
        error: `Error en Supabase: ${supabaseError.message}`,
        url: uploadResult.url,
        storage: uploadResult // Imagen ya está en storage
      });
    }

    // ÉXITO: Imagen subida y guardada
    return res.status(200).json({
      success: true,
      url: uploadResult.url,
      url_thumb: uploadResult.variants?.thumb?.url || null,
      url_medium: uploadResult.variants?.medium?.url || null,
      url_large: uploadResult.variants?.large?.url || null,
      variantes: uploadResult.variants || null,
      storage: uploadResult,
      supabase: data,
      message: 'Imagen subida y guardada exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en API upload-image:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Error interno del servidor'
    });
  }
}
