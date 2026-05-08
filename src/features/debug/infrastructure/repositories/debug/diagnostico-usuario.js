/**
 * Diagnóstico completo de usuario y tiendas
 * Muestra exactamente qué está pasando en la BD
 */

import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    // 1. Obtener Clerk ID
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return res.status(401).json({ error: 'No autenticado en Clerk' });
    }

    console.log(`\n🔍 DIAGNÓSTICO COMPLETO`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Clerk User ID: ${clerkId}`);

    // 2. Buscar usuario por clerk_user_id
    const { data: usuarioByClerk } = await supabaseAdmin
      .from('usuario')
      .select('id, nombre, email, clerk_user_id')
      .eq('clerk_user_id', clerkId)
      .maybeSingle();

    console.log(`\n1️⃣ Búsqueda por clerk_user_id:`);
    if (usuarioByClerk) {
      console.log(`   ✅ ENCONTRADO: ${usuarioByClerk.nombre} (ID: ${usuarioByClerk.id})`);
    } else {
      console.log(`   ❌ NO ENCONTRADO`);
    }

    // 3. Obtener TODOS los usuarios (para diagnosticar)
    const { data: todosUsuarios } = await supabaseAdmin
      .from('usuario')
      .select('id, nombre, email, clerk_user_id')
      .limit(10);

    console.log(`\n2️⃣ Todos los usuarios en BD (primeros 10):`);
    if (todosUsuarios && todosUsuarios.length > 0) {
      todosUsuarios.forEach(u => {
        const match = u.clerk_user_id === clerkId ? ' ← MATCH!' : '';
        console.log(`   - ID ${u.id}: ${u.nombre} (${u.email}) [clerk: ${u.clerk_user_id?.substring(0, 15)}...${u.clerk_user_id ? u.clerk_user_id.substring(u.clerk_user_id.length - 5) : 'NULL'}]${match}`);
      });
    } else {
      console.log(`   ⚠️  No hay usuarios en la BD!`);
    }

    // 4. Obtener TODAS las tiendas
    const { data: todasTiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre, id_propietario')
      .limit(20);

    console.log(`\n3️⃣ Todas las tiendas en BD:`);
    if (todasTiendas && todasTiendas.length > 0) {
      todasTiendas.forEach(t => {
        const usuarioMatch = usuarioByClerk && t.id_propietario === usuarioByClerk.id ? ' ← TÚ!' : '';
        console.log(`   - ID ${t.id}: ${t.nombre} (propietario: ${t.id_propietario})${usuarioMatch}`);
      });
    } else {
      console.log(`   ⚠️  No hay tiendas en la BD!`);
    }

    // 5. Si encontró usuario, obtener sus tiendas
    let tiendasDelUsuario = [];
    if (usuarioByClerk) {
      const { data: tiendas } = await supabaseAdmin
        .from('tienda')
        .select('id, nombre, id_propietario')
        .eq('id_propietario', usuarioByClerk.id);

      tiendasDelUsuario = tiendas || [];
      console.log(`\n4️⃣ Tiendas del usuario ${usuarioByClerk.nombre}:`);
      if (tiendasDelUsuario.length > 0) {
        tiendasDelUsuario.forEach(t => {
          console.log(`   ✅ ID ${t.id}: ${t.nombre}`);
        });
      } else {
        console.log(`   ❌ No tiene tiendas asociadas!`);
      }
    }

    // 6. Obtener interacciones que existen
    const { data: interacciones, count } = await supabaseAdmin
      .from('interaccion')
      .select('*', { count: 'exact' })
      .limit(5);

    console.log(`\n5️⃣ Interacciones en BD:`);
    console.log(`   Total: ${count}`);

    // 7. Obtener productos
    const { data: productos, count: productoCount } = await supabaseAdmin
      .from('producto')
      .select('*', { count: 'exact' })
      .limit(5);

    console.log(`\n6️⃣ Productos en BD:`);
    console.log(`   Total: ${productoCount}`);

    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    return res.status(200).json({
      success: true,
      diagnostico: {
        clerk: {
          user_id: clerkId,
          autenticado: true
        },
        usuario: {
          encontrado: !!usuarioByClerk,
          datos: usuarioByClerk || null
        },
        tiendas: {
          total_en_bd: todasTiendas?.length || 0,
          tiendas_del_usuario: tiendasDelUsuario.length,
          lista: tiendasDelUsuario,
          todas: todasTiendas || []
        },
        interacciones: {
          total: count || 0
        },
        productos: {
          total: productoCount || 0
        },
        estado: {
          usuario_existe: !!usuarioByClerk,
          usuario_tiene_tiendas: tiendasDelUsuario.length > 0,
          hay_datos_en_bd: (count || 0) > 0
        },
        pasos_siguientes: usuarioByClerk
          ? tiendasDelUsuario.length > 0
            ? '✅ TODO OK - Usuario y tiendas existen'
            : '⚠️  Usuario existe pero NO tiene tiendas - verificar relación en BD'
          : '❌ Usuario NO existe en BD - problema de autenticación'
      }
    });

  } catch (error) {
    console.error('❌ Error en diagnóstico:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
