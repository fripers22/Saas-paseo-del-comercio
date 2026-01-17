/**
 * API Route: /api/tiendas/[id]
 * 
 * Obtiene una tienda específica por ID con información completa
 */

import { createClient } from '@supabase/supabase-js';

// Cliente admin de Supabase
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
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'ID de tienda requerido' });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('tienda')
      .select(`
        id,
        nombre_tienda,
        descripcion,
        redes_sociales,
        fecha_creacion,
        id_propietario,
        imagen_tienda!imagen_tienda_tienda_id_fkey (
          url_imagen,
          tipo_imagen,
          activa
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Tienda no encontrada' });
      }
      console.error('Error al obtener tienda:', error);
      return res.status(500).json({ 
        error: 'Error al obtener tienda',
        details: error.message 
      });
    }

    // Obtener conteo de productos activos de la tienda
    const { count: productCount } = await supabaseAdmin
      .from('producto')
      .select('*', { count: 'exact', head: true })
      .eq('tienda_id', id)
      .eq('estado_producto', 'publicado');

    // Obtener la primera imagen activa de tipo logo
    const logoImage = Array.isArray(data.imagen_tienda) 
      ? data.imagen_tienda.find(img => img.activa && img.tipo_imagen === 'logo')
      : data.imagen_tienda;

    const store = {
      id: data.id,
      nombre: data.nombre_tienda,
      name: data.nombre_tienda,
      descripcion: data.descripcion,
      description: data.descripcion,
      redesSociales: data.redes_sociales,
      fechaCreacion: data.fecha_creacion,
      idPropietario: data.id_propietario,
      productCount: productCount || 0,
      logo: logoImage?.url_imagen || null,
      image: logoImage?.url_imagen || null
    };

    return res.status(200).json({ 
      success: true,
      store 
    });

  } catch (error) {
    console.error('Error en /api/tiendas/[id]:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
