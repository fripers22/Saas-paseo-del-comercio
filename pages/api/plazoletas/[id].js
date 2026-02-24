/**
 * =========================================
 * API ROUTE: UPDATE/DELETE PLAZOLETA
 * =========================================
 *
 * @route PUT /api/plazoletas/[id]
 * @route DELETE /api/plazoletas/[id]
 */

import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';
import * as PlazoletaModel from '../../../backend/supabase/models/plazoleta/Plazoleta.model.js';
import * as ImagenPlazoletaModel from '../../../backend/supabase/models/imagenes/ImagenPlazoleta.model.js';
import ImageStorageService from '../../../lib/storage/ImageStorageService.js';
import { invalidatePlazoletasCache } from '../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../backend/cache/imageStorageCache.js';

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
  const { id } = req.query;

  if (!id || isNaN(Number(id))) {
    return res.status(400).json({
      success: false,
      error: 'ID invalido',
      message: 'El ID debe ser un numero valido'
    });
  }

  const plazoletaId = Number(id);

  if (req.method === 'PUT') {
    return handlePut(req, res, plazoletaId);
  }

  if (req.method === 'DELETE') {
    return handleDelete(req, res, plazoletaId);
  }

  return res.status(405).json({
    success: false,
    error: 'Metodo no permitido',
    message: 'Solo se permiten PUT y DELETE'
  });
}

async function upsertPlazoletaImage(plazoletaId, tipoImagen, imageData, orden, altText) {
  if (!imageData || !imageData.url_imagen) return;

  const { data: existing, error: selectError } = await supabaseAdmin
    .from('imagen_plazoleta')
    .select('id')
    .eq('id_ubicacion', plazoletaId)
    .eq('tipo_imagen', tipoImagen)
    .limit(1);

  if (selectError) {
    throw selectError;
  }

  if (existing && existing.length > 0) {
    const { error: updateError } = await supabaseAdmin
      .from('imagen_plazoleta')
      .update({
        url_imagen: imageData.url_imagen,
        url_thumb: imageData.url_thumb || null,
        url_medium: imageData.url_medium || null,
        url_large: imageData.url_large || null,
        variantes: imageData.variantes || null,
        orden: orden,
        activa: true,
        alt_text: altText || ''
      })
      .eq('id', existing[0].id);

    if (updateError) throw updateError;
    return;
  }

  const { error: insertError } = await supabaseAdmin
    .from('imagen_plazoleta')
    .insert({
      id_ubicacion: plazoletaId,
      url_imagen: imageData.url_imagen,
      url_thumb: imageData.url_thumb || null,
      url_medium: imageData.url_medium || null,
      url_large: imageData.url_large || null,
      variantes: imageData.variantes || null,
      tipo_imagen: tipoImagen,
      orden: orden,
      activa: true,
      alt_text: altText || ''
    });

  if (insertError) throw insertError;
}

async function handlePut(req, res, plazoletaId) {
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
    } = req.body || {};

    const updates = {};
    if (nombre !== undefined) updates.nombre = nombre?.trim();
    if (descripcion !== undefined) updates.descripcion = descripcion?.trim();
    if (slug !== undefined) updates.slug = slug?.trim();
    if (tipo_ubicacion !== undefined) updates.tipo_ubicacion = tipo_ubicacion?.trim();

    const normalizedIcono = normalizeImageData(iconoData, iconoUrl);
    const normalizedFondo = normalizeImageData(fondoData, fondoUrl);
    const normalizedProductos = normalizeImageData(productosFondoData, productosFondoUrl);

    const hasImageUpdates = !!normalizedIcono || !!normalizedFondo || !!normalizedProductos;

    if (Object.keys(updates).length === 0 && !hasImageUpdates) {
      return res.status(400).json({
        success: false,
        error: 'Sin cambios',
        message: 'No se proporcionaron campos para actualizar'
      });
    }

    let updated = null;
    if (Object.keys(updates).length > 0) {
      updated = await PlazoletaModel.updatePlazoleta(plazoletaId, updates);
    }

    const nombreAlt = nombre || updated?.nombre || 'plazoleta';
    await upsertPlazoletaImage(plazoletaId, 'principal', normalizedIcono, 1, `Icono de ${nombreAlt}`);
    await upsertPlazoletaImage(plazoletaId, 'detalle', normalizedFondo, 2, `Fondo de ${nombreAlt}`);
    await upsertPlazoletaImage(plazoletaId, 'plazoleta_productos_fondo', normalizedProductos, 3, `Fondo de productos - ${nombreAlt}`);

    invalidatePlazoletasCache();

    // ✅ Invalidar cache de imágenes (imágenes actualizadas)
    const imagenesToInvalidate = [
      normalizedIcono?.url_imagen,
      normalizedFondo?.url_imagen,
      normalizedProductos?.url_imagen
    ].filter(Boolean);
    
    if (imagenesToInvalidate.length > 0) {
      try {
        invalidateImages(imagenesToInvalidate);
      } catch (cacheError) {
        console.warn('[PLAZOLETAS UPDATE] Advertencia invalidando cache de imágenes:', cacheError.message);
      }
    }

    return res.status(200).json({
      success: true,
      data: updated,
      message: 'Plazoleta actualizada exitosamente'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al actualizar plazoleta',
      message: 'No fue posible actualizar la plazoleta'
    });
  }
}

async function handleDelete(req, res, plazoletaId) {
  try {
    const imagenes = await ImagenPlazoletaModel.getImagenesByPlazoleta(plazoletaId);

    // ✅ Recolectar URLs antes de eliminar
    const imagenesToInvalidate = [];
    
    for (const imagen of imagenes || []) {
      if (imagen.url_imagen) {
        imagenesToInvalidate.push(imagen.url_imagen);
        await ImageStorageService.deleteImageByUrl(imagen.url_imagen);
      }
      if (imagen.url_thumb) await ImageStorageService.deleteImageByUrl(imagen.url_thumb);
      if (imagen.url_medium) await ImageStorageService.deleteImageByUrl(imagen.url_medium);
      if (imagen.url_large) await ImageStorageService.deleteImageByUrl(imagen.url_large);
    }

    await supabaseAdmin
      .from('imagen_plazoleta')
      .delete()
      .eq('id_ubicacion', plazoletaId);

    await PlazoletaModel.deletePlazoleta(plazoletaId);
    invalidatePlazoletasCache();
    
    // ✅ Invalidar cache de imágenes (imágenes eliminadas)
    if (imagenesToInvalidate.length > 0) {
      try {
        invalidateImages(imagenesToInvalidate);
      } catch (cacheError) {
        console.warn('[PLAZOLETAS DELETE] Advertencia invalidando cache de imágenes:', cacheError.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Plazoleta eliminada exitosamente'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al eliminar plazoleta',
      message: 'No fue posible eliminar la plazoleta'
    });
  }
}
