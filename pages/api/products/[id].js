/**
 * API Route: /api/products/[id]
 * 
 * Endpoint para obtener un producto COMPLETO por ID.
 * Incluye todas las relaciones: imágenes, características, etiquetas, valoraciones.
 * Invalida el cache cuando se actualiza o elimina un producto.
 * 
 * Arquitectura: Usa products.service.js (capa de servicio backend)
 */

import productsService from '../../../backend/supabase/services/products.service.js';
import { invalidateStoreProductsCache, invalidateAllProductsCache } from '../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../backend/cache/imageStorageCache.js';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    console.error('[API /products/[id]] Error: ID no proporcionado');
    return res.status(400).json({ error: 'ID de producto requerido' });
  }

  // GET - Obtener producto completo
  if (req.method === 'GET') {
    try {
      // ✅ Usar servicio backend con todas las relaciones
      const product = await productsService.fetchComplete(parseInt(id));
      
      if (!product) {
        console.error('[API /products/[id]] Error: Producto no encontrado');
        return res.status(404).json({ 
          error: 'Producto no encontrado'
        });
      }

      const productSummary = {
        id: product.id,
        name: product.name || product.nombre || product.nombre_producto,
        description: product.description || product.descripcion,
        price: product.price ?? product.precio_base,
        stock: product.stock ?? product.cantidad,
        category: product.categoryId || product.categoria,
        status: product.status || product.estado,
        images: Array.isArray(product.images) ? product.images.length : 0,
        etiquetas: Array.isArray(product.etiquetas) ? product.etiquetas.length : 0,
        caracteristicas: Array.isArray(product.caracteristicas) ? product.caracteristicas.length : 0,
        customDetails: Array.isArray(product.customDetails) ? product.customDetails.length : 0,
        storeId: product.storeId || product.tienda_id
      };

      return res.status(200).json({ 
        success: true,
        product 
      });

    } catch (error) {
      console.error('[API /products/[id]] ❌ Error capturado:', error);
      console.error('[API /products/[id]] Stack trace:', error.stack);
      return res.status(500).json({ 
        error: 'Error interno del servidor',
        details: error.message 
      });
    }
  }

  // PUT - Actualizar producto
  if (req.method === 'PUT') {
    try {
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      );

      // Obtener storeId del producto antes de actualizar
      const { data: product } = await supabaseAdmin
        .from('producto')
        .select('tienda_id')
        .eq('id', parseInt(id))
        .single();

      const updatedProduct = await productsService.update(parseInt(id), req.body);
      
      if (!updatedProduct) {
        return res.status(404).json({ 
          success: false,
          error: 'Producto no encontrado' 
        });
      }

      // ✅ INVALIDAR CACHE: El producto ha sido actualizado
      if (product?.tienda_id) {
        invalidateStoreProductsCache(product.tienda_id);
        invalidateAllProductsCache(); // 👈 Importante: Para que se vea en vista de plazoleta
        console.log(`✅ [CACHE INVALIDATE] Productos de tienda #${product.tienda_id} y cache general invalidados`);
      }
      
      // ✅ Invalidar cache de imágenes (si se actualizaron)
      if (updatedProduct?.images && Array.isArray(updatedProduct.images)) {
        const imagenesToInvalidate = updatedProduct.images
          .map(img => img.url_imagen || img.url)
          .filter(Boolean);
        
        if (imagenesToInvalidate.length > 0) {
          try {
            invalidateImages(imagenesToInvalidate);
          } catch (cacheError) {
            console.warn('[PRODUCTS UPDATE] Advertencia invalidando cache de imágenes:', cacheError.message);
          }
        }
      }
      
      return res.status(200).json({ 
        success: true,
        product: updatedProduct
      });

    } catch (error) {
      console.error('[API /products/[id]] ❌ Error al actualizar:', error);
      return res.status(500).json({ 
        success: false,
        error: 'Error al actualizar el producto',
        details: error.message 
      });
    }
  }

  // DELETE - Eliminar producto
  if (req.method === 'DELETE') {
    try {
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      );

      // Obtener storeId y imágenes del producto antes de eliminarlo
      const { data: product } = await supabaseAdmin
        .from('producto')
        .select('tienda_id')
        .eq('id', parseInt(id))
        .single();

      // ✅ Obtener imágenes antes de eliminar
      const { data: productImages } = await supabaseAdmin
        .from('imagen_producto')
        .select('url_imagen')
        .eq('id_producto', parseInt(id));

      const result = await productsService.delete(parseInt(id));
      
      if (!result.success) {
        return res.status(404).json({ 
          success: false,
          error: 'Producto no encontrado' 
        });
      }

      // ✅ INVALIDAR CACHE: El producto ha sido eliminado
      if (product?.tienda_id) {
        invalidateStoreProductsCache(product.tienda_id);
        invalidateAllProductsCache(); // 👈 Importante: Para que se vea en vista de plazoleta
        console.log(`✅ [CACHE INVALIDATE] Productos de tienda #${product.tienda_id} y cache general invalidados`);
      }
      
      // ✅ Invalidar cache de imágenes (imágenes del producto eliminado)
      if (productImages && Array.isArray(productImages)) {
        const imagenesToInvalidate = productImages
          .map(img => img.url_imagen)
          .filter(Boolean);
        
        if (imagenesToInvalidate.length > 0) {
          try {
            invalidateImages(imagenesToInvalidate);
          } catch (cacheError) {
            console.warn('[PRODUCTS DELETE] Advertencia invalidando cache de imágenes:', cacheError.message);
          }
        }
      }
      
      return res.status(200).json(result);

    } catch (error) {
      console.error('[API /products/[id]] ❌ Error al eliminar:', error);
      return res.status(500).json({ 
        success: false,
        error: 'Error al eliminar el producto',
        details: error.message 
      });
    }
  }

  // Método no permitido
  return res.status(405).json({ error: 'Método no permitido' });
}
