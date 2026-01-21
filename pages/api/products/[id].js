/**
 * API Route: /api/products/[id]
 * 
 * Endpoint para obtener un producto COMPLETO por ID.
 * Incluye todas las relaciones: imágenes, características, etiquetas, valoraciones.
 * 
 * Arquitectura: Usa products.service.js (capa de servicio backend)
 */

import productsService from '../../../backend/supabase/services/products.service.js';

export default async function handler(req, res) {
  // Solo permitir GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { id } = req.query;
  console.log('[API /products/[id]] Petición recibida para producto ID:', id);

  if (!id) {
    console.error('[API /products/[id]] Error: ID no proporcionado');
    return res.status(400).json({ error: 'ID de producto requerido' });
  }

  try {
    console.log('[API /products/[id]] Llamando a productsService.fetchComplete...');
    // ✅ Usar servicio backend con todas las relaciones
    const product = await productsService.fetchComplete(parseInt(id));
    console.log('[API /products/[id]] Producto obtenido exitosamente:', product?.id);

    if (!product) {
      console.error('[API /products/[id]] Error: Producto no encontrado');
      return res.status(404).json({ 
        error: 'Producto no encontrado'
      });
    }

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
