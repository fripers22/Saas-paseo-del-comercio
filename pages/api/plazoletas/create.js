/**
 * =========================================
 * API ENDPOINT: Crear Plazoleta con Imágenes
 * =========================================
 * 
 * POST /api/plazoletas/create
 * 
 * Crea una nueva plazoleta en la base de datos junto con sus imágenes
 * (icono principal, fondo y fondo de productos)
 * 
 * Body esperado:
 * {
 *   nombre: string,
 *   descripcion: string,
 *   slug: string,
 *   tipo_ubicacion: 'plazoleta' | 'categoria',
 *   iconoUrl: string (URL del icono principal),
 *   fondoUrl: string (URL de imagen de fondo),
 *   productosFondoUrl: string (URL de fondo de productos)
 * }
 */

import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';
import { invalidatePlazoletasCache } from '../../../backend/node-cache/dataCache.js';

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Método no permitido. Use POST.'
    });
  }

  try {
    const { nombre, descripcion, slug, tipo_ubicacion, iconoUrl, fondoUrl, productosFondoUrl } = req.body;

    // Validaciones
    if (!nombre || !slug) {
      return res.status(400).json({
        success: false,
        message: 'Nombre y slug son requeridos'
      });
    }

    // 1. Crear plazoleta usando Admin client (bypasea RLS)
    const { data: plazoleta, error: plazoletaError } = await supabaseAdmin
      .from('plazoleta')
      .insert({
        nombre,
        descripcion: descripcion || '',
        slug,
        tipo_ubicacion: tipo_ubicacion || 'plazoleta'
      })
      .select()
      .single();

    if (plazoletaError) {
      throw new Error(`Error creando plazoleta: ${plazoletaError.message}`);
    }

    // 2. Crear imágenes asociadas
    const imagesToInsert = [];

    if (iconoUrl) {
      imagesToInsert.push({
        id_ubicacion: plazoleta.id,
        url_imagen: iconoUrl,
        tipo_imagen: 'principal',
        orden: 1,
        activa: true,
        alt_text: `Icono de ${nombre}`
      });
    }

    if (fondoUrl) {
      imagesToInsert.push({
        id_ubicacion: plazoleta.id,
        url_imagen: fondoUrl,
        tipo_imagen: 'detalle',
        orden: 2,
        activa: true,
        alt_text: `Fondo de ${nombre}`
      });
    }

    if (productosFondoUrl) {
      imagesToInsert.push({
        id_ubicacion: plazoleta.id,
        url_imagen: productosFondoUrl,
        tipo_imagen: 'plazoleta_productos_fondo',
        orden: 3,
        activa: true,
        alt_text: `Fondo de productos - ${nombre}`
      });
    }

    if (imagesToInsert.length > 0) {
      const { data: imagenes, error: imagenesError } = await supabaseAdmin
        .from('imagen_plazoleta')
        .insert(imagesToInsert)
        .select();

      if (imagenesError) {
        console.error('Error creando imágenes:', imagenesError.message);
        // No lanzar error, ya se creó la plazoleta
      }
    }

    // Respuesta exitosa
    // Invalidar cache de plazoletas después de crear
    invalidatePlazoletasCache();
    
    return res.status(201).json({
      success: true,
      message: 'Plazoleta creada exitosamente',
      data: {
        plazoleta,
        imagenes: imagesToInsert.length
      }
    });

  } catch (error) {
    console.error('❌ Error en create-plazoleta:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
