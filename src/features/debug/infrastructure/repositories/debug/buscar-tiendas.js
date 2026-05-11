/**
 * Verificar si las tiendas realmente no existen
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    console.log(`\n🔍 BÚSQUEDA ESPECÍFICA DE TIENDAS`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    const tiendaIds = [46, 62, 50, 49, 63, 61, 60, 73]; // 73 era de los datos anteriores

    // 1. Buscar cada tienda específicamente
    console.log(`\n1️⃣ Buscando tiendas específicamente por ID:`);
    const tiendasEncontradas = [];
    
    for (const id of tiendaIds) {
      const { data: tienda } = await supabaseAdmin
        .from('tienda')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (tienda) {
        console.log(`   ✅ Tienda ${id}: ${tienda.nombre} → propietario: ${tienda.id_propietario}`);
        tiendasEncontradas.push(tienda);
      } else {
        console.log(`   ❌ Tienda ${id}: NO ENCONTRADA`);
      }
    }

    // 2. Contar tiendas totales
    const { count: totalTiendas } = await supabaseAdmin
      .from('tienda')
      .select('*', { count: 'exact' });

    console.log(`\n2️⃣ Total de tiendas en BD: ${totalTiendas}`);

    // 3. Si hay tiendas, listar TODAS
    if (totalTiendas > 0) {
      const { data: todas } = await supabaseAdmin
        .from('tienda')
        .select('id, nombre, id_propietario');
      
      console.log(`\n3️⃣ Todas las tiendas:`);
      todas?.forEach(t => {
        console.log(`   - ID ${t.id}: ${t.nombre} (propietario: ${t.id_propietario})`);
      });
    }

    // 4. Buscar usuarios que sean propietarios
    console.log(`\n4️⃣ Usuarios que son propietarios:`);
    const idsUnicos = tiendasEncontradas.map(t => t.id_propietario);
    if (idsUnicos.length > 0) {
      const { data: propietarios } = await supabaseAdmin
        .from('usuario')
        .select('id, nombre, clerk_user_id, email')
        .in('id', idsUnicos);

      if (propietarios && propietarios.length > 0) {
        propietarios.forEach(u => {
          console.log(`   ✅ Usuario ${u.id}: ${u.nombre} (${u.email}) - Clerk: ${u.clerk_user_id}`);
        });
      } else {
        console.log(`   ❌ Los propietarios NO existen en tabla usuario`);
      }
    }

    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    return res.status(200).json({
      success: true,
      resultado: {
        tiendas_buscadas: tiendaIds,
        tiendas_encontradas: tiendasEncontradas.length,
        tiendas_total_bd: totalTiendas,
        tiendas: tiendasEncontradas,
        diagnostico: totalTiendas === 0
          ? '❌ CRÍTICO: Las tiendas NO existen en la BD. Podrían haber sido eliminadas.'
          : tiendasEncontradas.length === 0
            ? '⚠️  Las tiendas especificadas no existen, pero hay otras en la BD'
            : '⚠️  Algunas tiendas existen, pero faltan otras'
      }
    });

  } catch (error) {
    console.error('❌ Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
