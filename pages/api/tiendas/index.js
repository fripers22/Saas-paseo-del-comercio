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

// Ya no usamos mapeo hardcodeado, las plazoletas crean categorías con su propio nombre
// El trigger de la BD sincroniza automáticamente plazoleta.nombre → categoria.nombre

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { categoria, search, destacadas, limit, id_propietario } = req.query;

    let query = supabaseAdmin
      .from('tienda')
      .select(`
        id, 
        nombre_tienda, 
        descripcion,
        redes_sociales,
        fecha_creacion,
        organizacion_id,
        id_propietario,
        imagen_tienda!imagen_tienda_tienda_id_fkey (
          url_imagen,
          url_thumb,
          url_medium,
          url_large,
          tipo_imagen,
          activa
        )
      `);

    // Filtro por propietario
    if (id_propietario) {
      query = query.eq('id_propietario', parseInt(id_propietario));
    }

    // Filtro por categoría: tiendas que tengan al menos un producto de esa categoría
    if (categoria) {
      // Usar el nombre de categoría directamente (sin mapeo)
      console.log('🔍 Buscando tiendas para categoría:', categoria);
      
      // Obtener ID de la categoría usando el nombre exacto
      const { data: categoriaData, error: catError } = await supabaseAdmin
        .from('categoria')
        .select('id')
        .ilike('nombre', categoria)
        .single();

      console.log('📌 Categoría encontrada:', categoriaData);
      if (catError) console.log('❌ Error al obtener categoría:', catError);

      if (catError || !categoriaData) {
        console.error('Error al obtener categoría:', catError);
        return res.status(200).json({ stores: [] });
      }

      // Subconsulta para obtener tiendas con productos de esa categoría
      // ✅ Solo incluir productos publicados para mostrar tiendas activas
      const { data: tiendasConProductos, error: tiendasError } = await supabaseAdmin
        .from('producto')
        .select('tienda_id, estado_producto')
        .eq('categoria_id', categoriaData.id)
        .eq('estado_producto', 'publicado');

      console.log('🏪 Tiendas con productos publicados en categoría:', tiendasConProductos?.length, 'productos:', tiendasConProductos);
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
        organizacion_id: t.organizacion_id,
        id_propietario: t.id_propietario,
        // ✅ Devolver objeto completo con variantes para optimización
        logo: logoImage ? {
          url_imagen: logoImage.url_imagen,
          url_thumb: logoImage.url_thumb,
          url_medium: logoImage.url_medium,
          url_large: logoImage.url_large,
        } : null,
        image: logoImage ? {
          url_imagen: logoImage.url_imagen,
          url_thumb: logoImage.url_thumb,
          url_medium: logoImage.url_medium,
          url_large: logoImage.url_large,
        } : null // Alias para compatibilidad
      };
    });

    // ✅ LOG RESUMEN
    console.log(`📄 [API/TIENDAS] ${stores.length} tiendas devueltas`);

    // Agregar headers para prevenir cache del navegador
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    return res.status(200).json({ 
      success: true,
      stores,
      tiendas: stores // Alias para compatibilidad con código existente
    });

  } catch (error) {
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
