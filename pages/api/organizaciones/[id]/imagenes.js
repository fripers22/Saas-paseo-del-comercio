/**
 * =========================================
 * API ROUTE: SUBIR IMÁGENES DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para subir imágenes (logo/banner) de una organización al storage activo
 * y registrarlas en la tabla imagen_organizacion
 *
 * @route POST /api/organizaciones/[id]/imagenes
 * @param {string} id - ID numérico de la organización
 * @returns {Object} Imagen subida con su URL
 */

import { IncomingForm } from 'formidable';
import fs from 'fs';
import ImageStorageService from '../../../../lib/storage/ImageStorageService.js';
import ImagenOrganizacionModel from '../../../../backend/supabase/models/organizacion/ImagenOrganizacion.model.js';
import OrganizacionModel from '../../../../backend/supabase/models/organizacion/Organizacion.model.js';
import { invalidateOrganizacionesCache } from '../../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../../backend/cache/imageStorageCache.js';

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

/**
 * GET - Obtener imágenes de una organización
 */
async function handleGet(req, res) {
  try {
    const { id } = req.query;

    console.log('🔍 [GET /api/organizaciones/:id/imagenes] ID:', id);

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID de organización inválido'
      });
    }

    const imagenes = await ImagenOrganizacionModel.getByOrganizacion(Number(id));
    
    console.log('📸 [GET /api/organizaciones/:id/imagenes] Imágenes encontradas:', {
      cantidad: imagenes?.length || 0,
      imagenes: imagenes?.map(img => ({
        tipo: img.tipo_imagen,
        url_imagen: img.url_imagen?.substring(0, 80),
        url_thumb: img.url_thumb ? 'SÍ' : 'NO',
        url_medium: img.url_medium ? 'SÍ' : 'NO',
        url_large: img.url_large ? 'SÍ' : 'NO',
        variantes: img.variantes ? 'SÍ' : 'NO'
      }))
    });

    return res.status(200).json({
      success: true,
      data: imagenes || []
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error al obtener las imágenes de la organización',
      error: error.message
    });
  }
}

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  // Enrutar según el método HTTP
  if (req.method === 'GET') {
    return handleGet(req, res);
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido',
      message: 'Solo se permiten GET y POST'
    });
  }

  // Resto del código POST...
  try {
    const { id } = req.query;

    // Validar ID
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID requerido',
        message: 'Se requiere el ID de la organización'
      });
    }

    const organizacionId = parseInt(id, 10);
    if (isNaN(organizacionId)) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido',
        message: 'El ID debe ser un número'
      });
    }

    // Verificar que la organización existe
    const organizacionExiste = await OrganizacionModel.exists(organizacionId);
    
    if (!organizacionExiste) {
      return res.status(404).json({
        success: false,
        error: 'Organización no encontrada',
        message: `No existe una organización con ID: ${organizacionId}`
      });
    }

    // Parsear formulario
    const { fields, files } = await parseForm(req);
    
    const file = files.imagen?.[0] || files.imagen || files.logo?.[0] || files.logo || files.file?.[0] || files.file;
    const tipoImagen = fields.tipo_imagen?.[0] || fields.tipo_imagen || 'logo';
    const alt = fields.alt?.[0] || fields.alt || `${tipoImagen} de organización`;

    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'Archivo requerido',
        message: 'No se encontró ningún archivo para subir'
      });
    }

    // Validar tipo de imagen
    const tiposValidos = ['logo', 'banner', 'fachada', 'interior', 'otro'];
    if (!tiposValidos.includes(tipoImagen)) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de imagen inválido',
        message: `El tipo debe ser uno de: ${tiposValidos.join(', ')}`
      });
    }

    // Validar formato de archivo
    const formatosPermitidos = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!formatosPermitidos.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: 'Formato no permitido',
        message: `Solo se permiten formatos: JPG, PNG, WEBP`
      });
    }

    // Leer archivo
    const fileBuffer = fs.readFileSync(file.filepath);

    const urlsToInvalidate = new Set();

    const addUrlToInvalidate = (url) => {
      if (url) urlsToInvalidate.add(url);
    };

    // 🆕 Subir en carpeta 'organizaciones' con variantes
    // Esto genera url_thumb (300px), url_medium (800px), url_large (1600px)
    const uploadResult = await ImageStorageService.uploadImageWithVariants(fileBuffer, 'organizaciones', {
      fileName: file.originalFilename || file.newFilename,
      mimeType: file.mimetype,
      tipoImagen: tipoImagen
    });

    // Limpiar archivo temporal
    fs.unlinkSync(file.filepath);

    console.log('📤 [imagenes.js] uploadResult:', {
      success: uploadResult.success,
      processed: uploadResult.processed,
      hasVariants: !!uploadResult.variants,
      variantKeys: uploadResult.variants ? Object.keys(uploadResult.variants) : [],
      url: uploadResult.url
    });

    if (!uploadResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Error al subir imagen',
        message: uploadResult.error
      });
    }

    addUrlToInvalidate(uploadResult.url);
    addUrlToInvalidate(uploadResult.variants?.thumb?.url);
    addUrlToInvalidate(uploadResult.variants?.medium?.url);
    addUrlToInvalidate(uploadResult.variants?.large?.url);

    // Si es logo, eliminar logo anterior (solo puede haber uno)
    if (tipoImagen === 'logo') {
      const logoAnterior = await ImagenOrganizacionModel.getLogo(organizacionId);
      
      if (logoAnterior) {
        // Eliminar del bucket S3 (todas las variantes)
        await ImageStorageService.deleteImageByUrl(logoAnterior.url_imagen);
        if (logoAnterior.url_thumb) await ImageStorageService.deleteImageByUrl(logoAnterior.url_thumb);
        if (logoAnterior.url_medium) await ImageStorageService.deleteImageByUrl(logoAnterior.url_medium);
        if (logoAnterior.url_large) await ImageStorageService.deleteImageByUrl(logoAnterior.url_large);
        // Eliminar de la base de datos
        await ImagenOrganizacionModel.delete(logoAnterior.id);

        addUrlToInvalidate(logoAnterior.url_imagen);
        addUrlToInvalidate(logoAnterior.url_thumb);
        addUrlToInvalidate(logoAnterior.url_medium);
        addUrlToInvalidate(logoAnterior.url_large);
      }
    }

    // 🆕 Guardar referencia en la base de datos CON VARIANTES
    const imagenData = {
      url_imagen: uploadResult.url || uploadResult.variants?.large?.url,  // URL principal
      url_thumb: uploadResult.variants?.thumb?.url || null,
      url_medium: uploadResult.variants?.medium?.url || null,
      url_large: uploadResult.variants?.large?.url || null,
      tipo_imagen: tipoImagen,
      alt: alt,
      organizacion_id: organizacionId
    };

    // Solo agregar variantes si está procesado y si existen
    if (uploadResult.processed && uploadResult.variants) {
      // Supabase maneja automáticamente JSONB, no necesitamos stringify
      imagenData.variantes = uploadResult.variants;
    }

    console.log('💾 [imagenes.js] Guardando imagen con datos:', {
      url_imagen: imagenData.url_imagen,
      url_thumb: imagenData.url_thumb,
      url_medium: imagenData.url_medium,
      url_large: imagenData.url_large,
      hasVariantes: !!imagenData.variantes,
      tipo_imagen: imagenData.tipo_imagen,
      organizacion_id: imagenData.organizacion_id
    });

    const imagenCreada = await ImagenOrganizacionModel.create(imagenData);

    // 🆕 Invalidar cache después de guardar
    invalidateOrganizacionesCache();

    if (urlsToInvalidate.size > 0) {
      try {
        invalidateImages(Array.from(urlsToInvalidate));
      } catch (cacheError) {
        console.warn('[ORGANIZACIONES IMAGENES] Advertencia invalidando cache de imágenes:', cacheError.message);
      }
    }

    // Respuesta exitosa
    return res.status(201).json({
      success: true,
      data: {
        id: imagenCreada.id,
        url_imagen: imagenCreada.url_imagen,
        url_thumb: imagenCreada.url_thumb,
        url_medium: imagenCreada.url_medium,
        url_large: imagenCreada.url_large,
        variantes: imagenCreada.variantes,
        tipo: imagenCreada.tipo_imagen,
        alt: imagenCreada.alt,
        organizacion_id: imagenCreada.organizacion_id,
        created_at: imagenCreada.created_at,
        // Info adicional del upload
        processed: uploadResult.processed,
        fileName: uploadResult.fileName
      },
      message: `Imagen de tipo '${tipoImagen}' subida exitosamente${uploadResult.processed ? ' (con variantes optimizadas)' : ''}`,
      metadata: {
        organizacionId: organizacionId,
        variantsGenerated: uploadResult.processed,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ [imagenes.js] Error completo:', error);
    console.error('❌ [imagenes.js] Error stack:', error.stack);
    console.error('❌ [imagenes.js] Error details:', {
      message: error.message,
      code: error.code,
      hint: error.hint,
      details: error.details
    });
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al subir imagen',
      message: 'No fue posible subir la imagen',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
