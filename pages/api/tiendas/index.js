/**
 * API Route: /api/tiendas
 * 
 * Endpoint para obtener lista de tiendas con filtros opcionales:
 * - categoria: Filtra tiendas que tengan productos de esa categoría
 * - search: Busca tiendas por nombre o descripción
 * - destacadas: Solo tiendas con productos activos
 * - limit: Límite de resultados
 */

import { createClient } from '@supabase/supabase-js';

// Cliente admin de Supabase (bypasea RLS)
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

// Mapeo de categorías (inglés → español)
const CATEGORY_MAPPING = {
  'technology': 'Tecnología',
  'tech': 'Tecnología',
  'automotive': 'Automotriz',
  'fashion': 'Moda',
  'food': 'Alimentos',
  'toys': 'Juguetería',
  'beauty': 'Belleza',
  'sports': 'Deportes',
  'home': 'Hogar',
  'health': 'Salud',
  'services': 'Servicios',
  'professional': 'Profesionales'
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { categoria, search, destacadas, limit } = req.query;

    let query = supabaseAdmin
      .from('tienda')
      .select(`
        id, 
        nombre_tienda, 
        descripcion,
        redes_sociales,
        fecha_creacion,
        imagen_tienda!imagen_tienda_tienda_id_fkey (
          url_imagen,
          tipo_imagen,
          activa
        )
      `);

    // Filtro por categoría: tiendas que tengan al menos un producto de esa categoría
    if (categoria) {
      const nombreCategoria = CATEGORY_MAPPING[categoria.toLowerCase()] || categoria;
      console.log('🔍 Buscando tiendas para categoría:', categoria, '→ nombre:', nombreCategoria);
      
      // Obtener ID de la categoría
      const { data: categoriaData, error: catError } = await supabaseAdmin
        .from('categoria')
        .select('id')
        .eq('nombre', nombreCategoria)
        .single();

      console.log('📌 Categoría encontrada:', categoriaData);
      if (catError) console.log('❌ Error al obtener categoría:', catError);

      if (catError || !categoriaData) {
        console.error('Error al obtener categoría:', catError);
        return res.status(200).json({ stores: [] });
      }

      // Subconsulta para obtener tiendas con productos de esa categoría
      // ✅ CAMBIO: Incluir productos en cualquier estado, no solo 'publicado'
      const { data: tiendasConProductos, error: tiendasError } = await supabaseAdmin
        .from('producto')
        .select('tienda_id, estado_producto')
        .eq('categoria_id', categoriaData.id);

      console.log('🏪 Tiendas con productos en categoría:', tiendasConProductos?.length, 'productos:', tiendasConProductos);
      if (tiendasError) console.log('❌ Error:', tiendasError);

      if (tiendasError) {
        console.error('Error al obtener tiendas con productos:', tiendasError);
        return res.status(500).json({ error: 'Error al filtrar tiendas' });
      }

      // Extraer IDs únicos de tiendas
      const tiendaIds = [...new Set(tiendasConProductos.map(p => p.tienda_id))];

      if (tiendaIds.length === 0) {
        return res.status(200).json({ stores: [] });
      }

      query = query.in('id', tiendaIds);
    }

    // Filtro de búsqueda por nombre o descripción
    if (search) {
      const searchTerm = search.toLowerCase();
      query = query.or(`nombre_tienda.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%`);
    }

    // Filtro de tiendas destacadas (con productos activos)
    if (destacadas === 'true') {
      const { data: tiendasConProductos } = await supabaseAdmin
        .from('producto')
        .select('tienda_id')
        .eq('estado_producto', 'publicado');

      const tiendaIds = [...new Set(tiendasConProductos.map(p => p.tienda_id))];
      
      if (tiendaIds.length > 0) {
        query = query.in('id', tiendaIds);
      }
    }

    // Limitar resultados
    if (limit) {
      query = query.limit(parseInt(limit));
    }

    // Ordenar por nombre
    query = query.order('nombre_tienda', { ascending: true });

    const { data, error } = await query;

    if (error) {
      console.error('Error al obtener tiendas:', error);
      return res.status(500).json({ 
        error: 'Error al obtener tiendas',
        details: error.message 
      });
    }

    // Mapear a formato consistente
    const stores = (data || []).map(t => {
      // Obtener la primera imagen activa de tipo logo
      const logoImage = Array.isArray(t.imagen_tienda) 
        ? t.imagen_tienda.find(img => img.activa && img.tipo_imagen === 'logo')
        : t.imagen_tienda;
      
      return {
        id: t.id,
        nombre: t.nombre_tienda,
        name: t.nombre_tienda, // Alias para compatibilidad
        descripcion: t.descripcion,
        description: t.descripcion, // Alias para compatibilidad
        redesSociales: t.redes_sociales,
        fechaCreacion: t.fecha_creacion,
        logo: logoImage?.url_imagen || null,
        image: logoImage?.url_imagen || null // Alias para compatibilidad
      };
    });

    return res.status(200).json({ 
      success: true,
      stores,
      tiendas: stores // Alias para compatibilidad con código existente
    });

  } catch (error) {
    console.error('Error en /api/tiendas:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
