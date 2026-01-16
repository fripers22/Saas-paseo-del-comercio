/**
 * API Route: /api/products/[id]
 * 
 * Endpoint para obtener un producto individual por ID.
 * Optimizado para traer solo campos necesarios.
 */

import { createClient } from '@supabase/supabase-js';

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
    // Query optimizada - Solo campos necesarios
    const { data, error } = await supabaseAdmin
      .from('producto')
      .select(`
        id,
        nombre,
        precio_base,
        calificacion_promedio,
        total_valoracion,
        categoria_id,
        tienda_id,
        descripcion,
        cantidad,
        imagen_productos!inner (
          url_imagen
        )
      `)
      .eq('id', id)
      .eq('imagen_productos.activa', true)
      .order('imagen_productos.orden', { ascending: true, foreignTable: 'imagen_productos' })
      .single();

    if (error) {
      console.error('Error al obtener producto:', error);
      return res.status(404).json({ 
        error: 'Producto no encontrado',
        details: error.message 
      });
    }

    // Mapear datos al formato esperado por frontend
    const product = {
      id: data.id,
      name: data.nombre,
      price: data.precio_base,
      rating: data.calificacion_promedio || 0,
      reviewCount: data.total_valoracion || 0,
      image: data.imagen_productos?.[0]?.url_imagen || null,
      images: data.imagen_productos?.map(img => img.url_imagen) || [],
      categoryId: data.categoria_id,
      storeId: data.tienda_id,
      description: data.descripcion,
      stock: data.cantidad,
      // Campos de descuento en null para uso futuro
      originalPrice: null,
      discount: 0
    };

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
