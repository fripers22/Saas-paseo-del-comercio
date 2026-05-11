/**
 * API Debug: /api/debug-tiendas
 * Endpoint para debugging - muestra todas las tiendas y productos de una categorÃ­a
 */

import { createClient } from '@supabase/supabase-js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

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

// Archivo de debug - Ya no se usa mapeo hardcodeado

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  const { categoria = 'food', tienda = 'alrock' } = req.query;

  try {
    // PRIMERO: Ver TODAS las categorÃ­as
    const { data: allCategorias } = await supabaseAdmin
      .from('categoria')
      .select('id, nombre');

    console.log('\nðŸ“‹ TODAS LAS CATEGORÃAS EN BD:');
    console.log(allCategorias?.map(c => `${c.id}: ${c.nombre}`));

    // SEGUNDO: Ver TODAS las tiendas
    const { data: allTiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda');

    console.log('\nðŸª TODAS LAS TIENDAS EN BD:');
    console.log(allTiendas?.map(t => `${t.id}: ${t.nombre_tienda}`));

    // TERCERO: Buscar la tienda especÃ­fica "al rock burger"
    const { data: alrockData } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda')
      .ilike('nombre_tienda', '%alrock%');

    console.log('\nðŸ” BÃšSQUEDA "alrock":', alrockData);

    // CUARTO: Si encontramos alrock, ver sus productos
    if (alrockData && alrockData.length > 0) {
      const alrockId = alrockData[0].id;
      console.log(`\nðŸ“¦ Productos de "al rock burger" (ID: ${alrockId}):`);
      
      const { data: alrockProductos } = await supabaseAdmin
        .from('producto')
        .select('id, nombre, tienda_id, categoria_id, estado_producto')
        .eq('tienda_id', alrockId);

      console.log(`Total productos: ${alrockProductos?.length}`);
      console.log(alrockProductos?.slice(0, 5));

      // Ver a quÃ© categorÃ­as pertenecen
      if (alrockProductos && alrockProductos.length > 0) {
        const categoryIds = [...new Set(alrockProductos.map(p => p.categoria_id))];
        const { data: productoCategorias } = await supabaseAdmin
          .from('categoria')
          .select('id, nombre')
          .in('id', categoryIds);
        
        console.log('\nðŸ·ï¸ CategorÃ­as de productos de al rock:', productoCategorias);
      }
    }

    // QUINTO: Ahora hacer la bÃºsqueda normal de categorÃ­a (sin mapeo)
    console.log(`\n\nðŸ” DEBUG: Buscando categorÃ­a "${categoria}"`);

    // Obtener la categorÃ­a usando el nombre exacto (case-insensitive)
    const { data: categoriaData, error: catError } = await supabaseAdmin
      .from('categoria')
      .select('*')
      .ilike('nombre', categoria)
      .single();

    if (catError || !categoriaData) {
      return res.status(200).json({
        error: 'CategorÃ­a no encontrada',
        nombreBuscado: categoria,
        inputOriginal: categoria,
        allCategorias: allCategorias?.map(c => c.nombre),
        catError,
        allTiendas: allTiendas?.map(t => ({ id: t.id, nombre: t.nombre_tienda })),
        alrockData
      });
    }

    console.log('âœ… CategorÃ­a encontrada:', categoriaData.id, categoriaData.nombre);

    // Obtener TODOS los productos de esa categorÃ­a
    const { data: productos, error: prodError } = await supabaseAdmin
      .from('producto')
      .select('id, nombre, tienda_id, estado_producto, categoria_id')
      .eq('categoria_id', categoriaData.id);

    console.log(`ðŸ“¦ Productos encontrados: ${productos?.length}`);
    if (productos?.length > 0) {
      console.log('Primeros 3 productos:', productos.slice(0, 3).map(p => ({ id: p.id, nombre: p.nombre, tienda_id: p.tienda_id })));
    }

    // Obtener tiendas Ãºnicas
    const tiendaIds = [...new Set(productos?.map(p => p.tienda_id) || [])];
    console.log(`ðŸª Tiendas Ãºnicas con productos: ${tiendaIds.length}`);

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
      details: undefined
    });
  }
}

