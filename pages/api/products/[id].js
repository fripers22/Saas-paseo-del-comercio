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

  if (!id) {
    return res.status(400).json({ error: 'ID de producto requerido' });
  }

  try {
    // ✅ Usar servicio backend con todas las relaciones
    const product = await productsService.fetchComplete(parseInt(id));

    if (!product) {
      return res.status(404).json({ 
        error: 'Producto no encontrado'
      });
    }

    return res.status(200).json({ 
      success: true,
      product 
    });

  } catch (error) {
    console.error('Error en /api/products/[id]:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
