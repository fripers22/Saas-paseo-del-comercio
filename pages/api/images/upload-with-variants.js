/**
 * =========================================
 * API ROUTE: UPLOAD IMAGEN CON VARIANTES
 * =========================================
 * 
 * Endpoint para subir imágenes con procesamiento optimizado:
 * - Genera 3 variantes (thumb, medium, large)
 * - Comprime manteniendo formato original
 * - Protege tipo_imagen "principal" e "icono" SOLO EN PLAZOLETAS (GIFs animados)
 * - Para productos, tiendas, organizaciones: procesa SIEMPRE
 * - Guarda URLs de variantes en base de datos
 * 
 * POST /api/images/upload-with-variants
 * 
 * Body (FormData):
 *   - file: File (imagen)
 *   - folder: string ('productos' | 'tiendas' | 'plazoletas' | 'organizaciones')
 *   - metadata: JSON string con datos adicionales
 *     - id_ubicacion: number (REQUERIDO para guardar en BD)
 *     - tipo_imagen: string ('principal' | 'logo' | 'banner' | etc)
 *     - orden: number
 *     - activa: boolean
 *     - alt_text: string
 * 
 * Respuesta:
 *   - success: boolean
 *   - url: string (URL de variante large o fallback a original)
 *   - variants: { thumb, medium, large } (URLs de variantes)
 *   - stats: { originalSize, compressedSize, compressionRatio }
 *   - storage: object (detalles de subida a storage)
 *   - supabase: object (registro en BD)
 * 
 * @module api/images/upload-with-variants
 * @author Comercio en Santander
 * @created 2026-02-09
 * @fase FASE 4 - Optimización de Imágenes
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

    // Parsear metadata
    const metadata = JSON.parse(metadataStr);
    const tipoImagen = metadata.tipo_imagen || metadata.tipo || 'principal';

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

    // PASO 1: Subir al storage activo con variantes optimizadas
    const uploadResult = await ImageStorageService.uploadImageWithVariants(
      fileObject, 
      folder,
      { tipoImagen }
    );

    if (!uploadResult.success) {
      return res.status(500).json({
        success: false,
        error: `Error al subir imagen: ${uploadResult.error}`
      });
    }

    // PASO 2: Guardar en Supabase (si hay id_ubicacion)
    // Determinar tabla según carpeta
    const tableMap = {
      productos: 'imagen_productos',
      tiendas: 'imagen_tienda',
      plazoletas: 'imagen_plazoleta',
      organizaciones: 'imagen_organizacion'
    };

    const tableName = tableMap[folder];
    
    // Si no hay tabla O no hay id_ubicacion, solo devolver resultado de storage
    if (!tableName || !metadata.id_ubicacion) {
      return res.status(200).json({
        success: true,
        processed: uploadResult.processed,
        url: uploadResult.url,
        variants: uploadResult.variants || null,
        stats: uploadResult.stats || null,
        storage: uploadResult,
        supabase: null,
        message: 'Imagen subida al storage activo (sin guardar en Supabase por falta de id_ubicacion o tabla desconocida)'
      });
    }

    // Preparar datos para insertar
    let insertData = {
      id_ubicacion: metadata.id_ubicacion,
      url_imagen: uploadResult.url,
      tipo_imagen: tipoImagen,
      orden: metadata.orden || 1,
      activa: metadata.activa !== undefined ? metadata.activa : true,
      alt_text: metadata.alt_text || ''
    };

    // Si se generaron variantes, agregar sus URLs
    if (uploadResult.processed && uploadResult.variants) {
      insertData = {
        ...insertData,
        url_thumb: uploadResult.variants?.thumb?.url || null,
        url_medium: uploadResult.variants?.medium?.url || null,
        url_large: uploadResult.variants?.large?.url || null,
        variantes: uploadResult.stats ? {
          originalSize: uploadResult.stats.originalSize,
          compressedSize: uploadResult.stats.compressedSize,
          compressionRatio: uploadResult.stats.compressionRatio,
          processedAt: new Date().toISOString()
        } : null
      };
    }

    // Insertar en Supabase usando Admin client (bypasea RLS)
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
        variants: uploadResult.variants,
        storage: uploadResult // Imágenes ya están en storage
      });
    }

    // ÉXITO: Imagen(es) subida(s) y guardada(s)
    return res.status(200).json({
      success: true,
      processed: uploadResult.processed,
      url: uploadResult.url,
      variants: uploadResult.variants || null,
      stats: uploadResult.stats || null,
      storage: uploadResult,
      supabase: data,
      message: uploadResult.processed 
        ? 'Imagen procesada con variantes y guardada exitosamente'
        : `Imagen tipo "${tipoImagen}" subida sin procesamiento (protegida) y guardada exitosamente`
    });

  } catch (error) {
    console.error('❌ Error en API upload-with-variants:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Error interno del servidor'
    });
  }
}
