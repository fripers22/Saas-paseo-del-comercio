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
import { invalidateImages } from '../../../backend/cache/contaboImageCache.js';

const normalizeImageData = (imageData, fallbackUrl) => {
  if (imageData && typeof imageData === 'object') {
    const url = imageData.url_imagen || imageData.url;
    if (!url) return null;
    return {
      url_imagen: url,
      url_thumb: imageData.url_thumb || null,
      url_medium: imageData.url_medium || null,
      url_large: imageData.url_large || null,
      variantes: imageData.variantes || imageData.variants || null
    };
  }

  if (fallbackUrl) {
    return { url_imagen: fallbackUrl };
  }

  return null;
};

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Método no permitido. Use POST.'
    });
  }

  try {
    const {
      nombre,
      descripcion,
      slug,
      tipo_ubicacion,
      iconoUrl,
      fondoUrl,
      productosFondoUrl,
      iconoData,
      fondoData,
      productosFondoData
    } = req.body;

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

    const normalizedIcono = normalizeImageData(iconoData, iconoUrl);
    const normalizedFondo = normalizeImageData(fondoData, fondoUrl);
    const normalizedProductos = normalizeImageData(productosFondoData, productosFondoUrl);

    if (normalizedIcono) {
      imagesToInsert.push({
        id_ubicacion: plazoleta.id,
        url_imagen: normalizedIcono.url_imagen,
        url_thumb: normalizedIcono.url_thumb || null,
        url_medium: normalizedIcono.url_medium || null,
        url_large: normalizedIcono.url_large || null,
        variantes: normalizedIcono.variantes || null,
        tipo_imagen: 'principal',
        orden: 1,
        activa: true,
        alt_text: `Icono de ${nombre}`
      });
    }

    if (normalizedFondo) {
      imagesToInsert.push({
        id_ubicacion: plazoleta.id,
        url_imagen: normalizedFondo.url_imagen,
        url_thumb: normalizedFondo.url_thumb || null,
        url_medium: normalizedFondo.url_medium || null,
        url_large: normalizedFondo.url_large || null,
        variantes: normalizedFondo.variantes || null,
        tipo_imagen: 'detalle',
        orden: 2,
        activa: true,
        alt_text: `Fondo de ${nombre}`
      });
    }

    if (normalizedProductos) {
      imagesToInsert.push({
        id_ubicacion: plazoleta.id,
        url_imagen: normalizedProductos.url_imagen,
        url_thumb: normalizedProductos.url_thumb || null,
        url_medium: normalizedProductos.url_medium || null,
        url_large: normalizedProductos.url_large || null,
        variantes: normalizedProductos.variantes || null,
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
    
    // ✅ Invalidar cache de imágenes (nuevas imágenes creadas)
    const imagenesToInvalidate = imagesToInsert
      .map(img => img.url_imagen)
      .filter(Boolean);
    
    if (imagenesToInvalidate.length > 0) {
      try {
        invalidateImages(imagenesToInvalidate);
      } catch (cacheError) {
        console.warn('[PLAZOLETAS CREATE] Advertencia invalidando cache de imágenes:', cacheError.message);
        // No bloquear respuesta si falla invalidación
      }
    }
    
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
