/**
 * API Debug: /api/debug-tiendas
 * Endpoint para debugging - muestra todas las tiendas y productos de una categoría
 */

import { createClient } from '@supabase/supabase-js';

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

const CATEGORY_MAPPING = {
  'technology': 'Tecnología',
  'tech': 'Tecnología',
  'automotive': 'Automotriz',
  'fashion': 'Moda',
  'food': 'Alimentos',
  'comida': 'Alimentos',
  'toys': 'Juguetería',
  'beauty': 'Belleza',
  'sports': 'Deportes',
  'home': 'Hogar',
  'health': 'Salud',
  'services': 'Servicios',
  'professional': 'Profesionales'
};

export default async function handler(req, res) {
  const { categoria = 'food', tienda = 'alrock' } = req.query;

  try {
    // PRIMERO: Ver TODAS las categorías
    const { data: allCategorias } = await supabaseAdmin
      .from('categoria')
      .select('id, nombre');

    console.log('\n📋 TODAS LAS CATEGORÍAS EN BD:');
    console.log(allCategorias?.map(c => `${c.id}: ${c.nombre}`));

    // SEGUNDO: Ver TODAS las tiendas
    const { data: allTiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda');

    console.log('\n🏪 TODAS LAS TIENDAS EN BD:');
    console.log(allTiendas?.map(t => `${t.id}: ${t.nombre_tienda}`));

    // TERCERO: Buscar la tienda específica "al rock burger"
    const { data: alrockData } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda')
      .ilike('nombre_tienda', '%alrock%');

    console.log('\n🔍 BÚSQUEDA "alrock":', alrockData);

    // CUARTO: Si encontramos alrock, ver sus productos
    if (alrockData && alrockData.length > 0) {
      const alrockId = alrockData[0].id;
      console.log(`\n📦 Productos de "al rock burger" (ID: ${alrockId}):`);
      
      const { data: alrockProductos } = await supabaseAdmin
        .from('producto')
        .select('id, nombre, tienda_id, categoria_id, estado_producto')
        .eq('tienda_id', alrockId);

      console.log(`Total productos: ${alrockProductos?.length}`);
      console.log(alrockProductos?.slice(0, 5));

      // Ver a qué categorías pertenecen
      if (alrockProductos && alrockProductos.length > 0) {
        const categoryIds = [...new Set(alrockProductos.map(p => p.categoria_id))];
        const { data: productoCategorias } = await supabaseAdmin
          .from('categoria')
          .select('id, nombre')
          .in('id', categoryIds);
        
        console.log('\n🏷️ Categorías de productos de al rock:', productoCategorias);
      }
    }

    // QUINTO: Ahora hacer la búsqueda normal de categoría
    const nombreCategoria = CATEGORY_MAPPING[categoria.toLowerCase()] || categoria;
    
    console.log(`\n\n🔍 DEBUG: Buscando categoría "${nombreCategoria}" (input: "${categoria}")`);

    // Obtener la categoría
    const { data: categoriaData, error: catError } = await supabaseAdmin
      .from('categoria')
      .select('*')
      .eq('nombre', nombreCategoria)
      .single();

    if (catError || !categoriaData) {
      return res.status(200).json({
        error: 'Categoría no encontrada',
        nombreBuscado: nombreCategoria,
        inputOriginal: categoria,
        allCategorias: allCategorias?.map(c => c.nombre),
        catError,
        allTiendas: allTiendas?.map(t => ({ id: t.id, nombre: t.nombre_tienda })),
        alrockData
      });
    }

    console.log('✅ Categoría encontrada:', categoriaData.id, categoriaData.nombre);

    // Obtener TODOS los productos de esa categoría
    const { data: productos, error: prodError } = await supabaseAdmin
      .from('producto')
      .select('id, nombre, tienda_id, estado_producto, categoria_id')
      .eq('categoria_id', categoriaData.id);

    console.log(`📦 Productos encontrados: ${productos?.length}`);
    if (productos?.length > 0) {
      console.log('Primeros 3 productos:', productos.slice(0, 3).map(p => ({ id: p.id, nombre: p.nombre, tienda_id: p.tienda_id })));
    }

    // Obtener tiendas únicas
    const tiendaIds = [...new Set(productos?.map(p => p.tienda_id) || [])];
    console.log(`🏪 Tiendas únicas con productos: ${tiendaIds.length}`);

    // Obtener detalles de tiendas
    const { data: tiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda')
      .in('id', tiendaIds);

    console.log('Tiendas encontradas:', tiendas?.map(t => `${t.id}: ${t.nombre_tienda}`));

    return res.status(200).json({
      success: true,
      categoriaId: categoriaData.id,
      categoriaNombre: categoriaData.nombre,
      productosTotal: productos?.length || 0,
      tiendaIds,
      tiendas: tiendas?.map(t => ({ id: t.id, nombre: t.nombre_tienda })) || [],
      productos: productos?.slice(0, 10) || [],
      allTiendas: allTiendas?.map(t => ({ id: t.id, nombre: t.nombre_tienda })),
      alrockInfo: alrockData
    });

  } catch (error) {
    console.error('Error en debug:', error);
    return res.status(500).json({
      error: error.message,
      stack: error.stack
    });
  }
}
