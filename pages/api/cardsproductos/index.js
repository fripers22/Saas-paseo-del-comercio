/**
 * API Route: /api/cardsproductos
 * 
 * Endpoint OPTIMIZADO para obtener productos para cards de plazoleta.
 * Solo retorna los campos MÍNIMOS necesarios para renderizar las cards.
 * Usa Node-Cache para optimizar las consultas (TTL: 1 hora)
 * 
 * Usado en: Vista plazoleta, home, grids de productos
 */

import { createClient } from '@supabase/supabase-js';
import { getCachedProducts, invalidateAllProductsCache, invalidateStoreProductsCache } from '../../../backend/node-cache/dataCache.js';

// Cliente admin de Supabase (bypasea RLS para consultas públicas)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

/**
 * Función interna para obtener productos desde Supabase
 */
async function fetchProductsFromDatabase(filters) {
  const { category, storeId, status, limit = 500, offset = 0 } = filters;

  // Si se proporciona una categoría como string, buscar su ID numérico
  let categoriaId = null;
  if (category) {
    // Si ya es un número, usarlo directamente
    if (typeof category === 'number' || !isNaN(parseInt(category))) {
      categoriaId = parseInt(category);
    } else {
      // Es un string, buscar el ID de la categoría usando el nombre exacto
      const { data: categoriaData, error: catError } = await supabaseAdmin
        .from('categoria')
        .select('id')
        .ilike('nombre', category)
        .eq('activa', true)
        .limit(1)
        .single();

      if (catError) {
        // Si no se encuentra, no filtrar por categoría
        categoriaId = null;
      } else {
        categoriaId = categoriaData.id;
      }
    }
  }

  // Construir query base - SOLO campos MÍNIMOS para las cards
  // Cards muestran: imagen, nombre, precio, rating, reviewCount, CATEGORÍA, visualizaciones
  let query = supabaseAdmin
    .from('producto')
    .select(`
      id,
      nombre,
      descripcion,
      precio_base,
      cantidad,
      calificacion_promedio,
      total_valoracion,
      total_visualizaciones,
      tienda_id,
      categoria_id,
      estado_producto,
      categoria!inner (
        id,
        nombre
      ),
      imagen_productos!left (
        url_imagen,
        url_thumb,
        url_medium,
        url_large,
        orden,
        activa
      )
    `);

  // Aplicar filtro de estado - Por defecto solo mostrar productos publicados
  // Se puede sobrescribir pasando status en el body
  // Si status es null o undefined explícitamente, no filtrar por estado
  if (status !== null && status !== undefined) {
    const productStatus = status || 'publicado';
    query = query.eq('estado_producto', productStatus);
  }

  // Aplicar filtros opcionales
  if (categoriaId) {
    query = query.eq('categoria_id', categoriaId);
  }

  if (storeId) {
    query = query.eq('tienda_id', storeId);
  }

  // Aplicar paginación
  query = query.range(offset, offset + limit - 1);

  // Ejecutar query
  const { data, error } = await query;

  if (error) {
    console.error('❌ [API] Error en query de productos:', error);
    throw error;
  }

  // 🔍 DEBUG: Mostrar lo que se obtiene de la BD antes del mapeo
  console.log(`📊 [fetchProductsFromDatabase] ${data?.length || 0} productos obtenidos de BD`);
  
  if (data && data.length > 0) {
    // Mostrar detalles del primer producto
    const primerProducto = data[0];
    console.log(`📦 Primer producto: ID=${primerProducto.id}, nombre=${primerProducto.nombre}, estado=${primerProducto.estado_producto}, imágenes=${primerProducto.imagen_productos?.length || 0}`);
  }

  // Mapear datos al formato camelCase para frontend
  const products = data.map(product => {
    // 📌 IMPORTANTE: Retornar TODAS las imágenes del producto, incluso si activa = false
    // Esto es especialmente importante para el dashboard donde queremos ver imágenes 
    // de productos inactivos/agotados
    const todasLasImagenes = (product.imagen_productos || [])
      .sort((a, b) => (a.orden || 999) - (b.orden || 999));
    
    // Intentar la primera imagen. Si no la hay, usar null explícitamente
    const primeraImagen = todasLasImagenes[0] || null;
    
    // 🔍 DEBUG: Mostrar si hay problemas
    if (!primeraImagen && todasLasImagenes.length > 0) {
      console.warn(`⚠️ [Mapeo] Producto ${product.id} tiene ${todasLasImagenes.length} imágenes pero primeraImagen es null`);
    }

    return {
      id: product.id,
      name: product.nombre,
      description: product.descripcion || '',
      descripcion: product.descripcion || '',
      price: product.precio_base,
      stock: product.cantidad ?? 0,
      cantidad: product.cantidad ?? 0,
      status: product.estado_producto || 'publicado',
      estado: product.estado_producto || 'publicado',
      rating: product.calificacion_promedio || 0,
      reviewCount: product.total_valoracion || 0,
      // ✅ Devolver objeto completo con variantes para optimización de imágenes
      image: primeraImagen ? {
        url_imagen: primeraImagen.url_imagen,
        url_thumb: primeraImagen.url_thumb,
        url_medium: primeraImagen.url_medium,
        url_large: primeraImagen.url_large,
      } : null, // null para que selectBestImageUrl muestre placeholder correcto
      // ✅ NUEVO: Exponer arreglo completo para fallback de edición
      images: todasLasImagenes.map((img) => ({
        url_imagen: img.url_imagen,
        url_thumb: img.url_thumb,
        url_medium: img.url_medium,
        url_large: img.url_large,
        orden: img.orden,
        activa: img.activa,
      })),
      storeId: product.tienda_id,
      categoria_principal: product.categoria?.nombre || 'sin-categoria',
      categoria: product.categoria?.nombre || 'sin-categoria',
      clicks: product.total_visualizaciones || 0, // Vistas del producto
      // Campos de descuento en null para uso futuro
      originalPrice: null,
      discount: 0
    };
  });

  return products;
}

export default async function handler(req, res) {
  // Manejar invalidación de cache (POST con ?invalidate=true o ?invalidateStore=true)
  if (req.method === 'POST' && req.query.invalidate === 'true') {
    invalidateAllProductsCache();
    return res.status(200).json({ success: true, message: 'Cache de todos los productos invalidado' });
  }

  if (req.method === 'POST' && req.query.invalidateStore) {
    const storeId = parseInt(req.query.invalidateStore);
    const deleted = invalidateStoreProductsCache(storeId);
    return res.status(200).json({ success: true, message: `${deleted} entradas de cache invalidadas` });
  }

  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const filters = {
      category: req.body.category || null,
      storeId: req.body.storeId || null,
      status: req.body.status !== undefined ? req.body.status : 'publicado',
      limit: req.body.limit || 500,
      offset: req.body.offset || 0,
    };

    // Usar Node-Cache para obtener datos
    const { data: products, cacheStatus } = await getCachedProducts(
      filters,
      () => fetchProductsFromDatabase(filters)
    );

    // ✅ LOG RESUMEN
    console.log(`📄 [API/PRODUCTOS] ${products.length} productos devueltos (${cacheStatus})`);
    
    // 🔍 DEBUG: Mostrar si hay productos sin imágenes
    const productsWithoutImages = products.filter(p => !p.image);
    if (productsWithoutImages.length > 0) {
      console.warn(`⚠️ [API/PRODUCTOS] ${productsWithoutImages.length} productos sin imágenes:`, 
        productsWithoutImages.map(p => ({ id: p.id, name: p.name, storeId: p.storeId }))
      );
    }

    // Agregar headers para prevenir cache del navegador
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    return res.status(200).json({ 
      success: true,
      products,
      total: products.length,
      _cacheStatus: cacheStatus  // Para debugging (quitar en producción si quieres)
    });

  } catch (error) {
    console.error('Error en /api/cardsproductos:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
