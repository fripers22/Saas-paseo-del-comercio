/**
 * =========================================
 * API ROUTE: /api/products/create
 * =========================================
 * 
 * Endpoint para crear un producto completo con todas sus relaciones
 * Maneja: producto base, imágenes, etiquetas y características
 * Invalida el cache de productos después de crear
 * 
 * @method POST
 * @auth Required
 */

import { createProductComplete } from '../../../backend/supabase/services/products.service.js';
import { VALIDATION_LIMITS } from '../../../backend/supabase/config/validation.limits.js';
import { invalidateStoreProductsCache, invalidateAllProductsCache } from '../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../backend/cache/imageStorageCache.js';

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido. Use POST' 
    });
  }

  try {
    
    const {
      // Datos básicos del producto
      tienda_id,
      categoria_id,
      nombre,
      descripcion,
      precio_base,
      cantidad,
      estado_producto,
      
      // Arrays de relaciones
      imagenes,
      etiquetas,
      caracteristicas
    } = req.body;

    // 1. Validaciones básicas
    if (!tienda_id) {
      return res.status(400).json({
        success: false,
        error: 'tienda_id es requerido'
      });
    }

    if (!nombre || nombre.trim().length < 3) {
      return res.status(400).json({
        success: false,
        error: 'El nombre del producto debe tener al menos 3 caracteres'
      });
    }
    
    if (nombre.trim().length > VALIDATION_LIMITS.PRODUCT_NAME.max) {
      return res.status(400).json({
        success: false,
        error: `El nombre no puede superar ${VALIDATION_LIMITS.PRODUCT_NAME.max} caracteres`
      });
    }
    
    if (descripcion && descripcion.trim().length > VALIDATION_LIMITS.PRODUCT_DESCRIPTION.max) {
      return res.status(400).json({
        success: false,
        error: `La descripción no puede superar ${VALIDATION_LIMITS.PRODUCT_DESCRIPTION.max} caracteres`
      });
    }

    if (!categoria_id || typeof categoria_id !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'categoria_id es requerido y debe ser un número'
      });
    }
    
    // 2. Validar arrays
    if (imagenes && !Array.isArray(imagenes)) {
      return res.status(400).json({
        success: false,
        error: 'imagenes debe ser un array'
      });
    }
    
    if (imagenes && imagenes.length > VALIDATION_LIMITS.IMAGES.max) {
      return res.status(400).json({
        success: false,
        error: `No puedes subir más de ${VALIDATION_LIMITS.IMAGES.max} imágenes`
      });
    }
    
    if (etiquetas && !Array.isArray(etiquetas)) {
      return res.status(400).json({
        success: false,
        error: 'etiquetas debe ser un array'
      });
    }
    
    if (etiquetas && etiquetas.length > VALIDATION_LIMITS.TAGS.max) {
      return res.status(400).json({
        success: false,
        error: `No puedes agregar más de ${VALIDATION_LIMITS.TAGS.max} etiquetas`
      });
    }
    
    if (caracteristicas && !Array.isArray(caracteristicas)) {
      return res.status(400).json({
        success: false,
        error: 'caracteristicas debe ser un array'
      });
    }
    
    if (caracteristicas && caracteristicas.length > VALIDATION_LIMITS.DETAILS.max) {
      return res.status(400).json({
        success: false,
        error: `No puedes agregar más de ${VALIDATION_LIMITS.DETAILS.max} características`
      });
    }

    // 3. Preparar datos del producto
    const productData = {
      tienda_id,
      categoria_id,
      nombre: nombre.trim(),
      descripcion: descripcion?.trim() || '',
      precio_base: parseFloat(precio_base) || 0,
      cantidad: parseInt(cantidad) || 0,
      estado_producto: estado_producto || 'publicado'
    };

    // 4. Crear producto con todas sus relaciones
    const result = await createProductComplete(
      productData,
      imagenes || [],
      etiquetas || [],
      caracteristicas || []
    );

    // ✅ INVALIDAR CACHE: Productos de esta tienda Y cache general
    invalidateStoreProductsCache(tienda_id);
    invalidateAllProductsCache(); // 👈 Importante: Para que se vea en vista de plazoleta
    console.log(`✅ [CACHE INVALIDATE] Productos de tienda #${tienda_id} y cache general invalidados`);

    // ✅ Invalidar cache de imágenes (nuevas imágenes de producto creadas)
    if (imagenes && Array.isArray(imagenes)) {
      const imagenesToInvalidate = imagenes
        .map(img => img.url_imagen || img.url)
        .filter(Boolean);
      
      if (imagenesToInvalidate.length > 0) {
        try {
          invalidateImages(imagenesToInvalidate);
        } catch (cacheError) {
          console.warn('[PRODUCTS CREATE] Advertencia invalidando cache de imágenes:', cacheError.message);
        }
      }
    }

    // 5. Respuesta exitosa
    return res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      producto: result.producto,
      id: result.id
    });

  } catch (error) {
    console.error('❌ Error en /api/products/create:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error al crear el producto',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
