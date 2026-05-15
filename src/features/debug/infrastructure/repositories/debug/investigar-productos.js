/**
 * Verifica a quién pertenecen los productos que existen
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    console.log(`\n🔍 INVESTIGAR PRODUCTOS HUÉRFANOS`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    // 1. Ver a quién pertenecen los productos
    const { data: productos } = await supabaseAdmin
      .from('producto')
      .select('id, nombre, tienda_id')
      .limit(20);

    console.log(`\n1️⃣ Primeros 20 productos y sus tienda_id:`);
    const tiendaIds = new Set();
    if (productos && productos.length > 0) {
      productos.forEach(p => {
        console.log(`   - ID ${p.id}: ${p.nombre} → tienda_id: ${p.tienda_id}`);
        tiendaIds.add(p.tienda_id);
      });
    }

    // 2. Buscar esas tiendas
    console.log(`\n2️⃣ Tiendas ID mencionadas en productos:`, Array.from(tiendaIds));

    for (const tiendaId of tiendaIds) {
      const { data: tienda } = await supabaseAdmin
        .from('tienda')
        .select('id, nombre, id_propietario')
        .eq('id', tiendaId)
        .single();

      if (tienda) {
        console.log(`   ✅ Tienda ${tiendaId}: ${tienda.nombre} (propietario: ${tienda.id_propietario})`);

        // Buscar quién es el propietario
        const { data: propietario } = await supabaseAdmin
          .from('usuario')
          .select('id, nombre, clerk_user_id')
          .eq('id', tienda.id_propietario)
          .maybeSingle();

        if (propietario) {
          console.log(`      └─ Propietario: ${propietario.nombre} (clerk: ${propietario.clerk_user_id})`);
        } else {
          console.log(`      └─ ❌ Propietario NO existe (ID: ${tienda.id_propietario})`);
        }
      } else {
        console.log(`   ❌ Tienda ${tiendaId}: NO EXISTE`);
      }
    }

    // 3. Ver info de interacciones
    const { data: interacciones } = await supabaseAdmin
      .from('interaccion')
      .select('tipo_interaccion, tienda_id, producto_id')
      .limit(10)
      .order('created_at', { ascending: false });

    console.log(`\n3️⃣ Últimas 10 interacciones:`);
    if (interacciones) {
      interacciones.forEach(i => {
        console.log(`   - ${i.tipo_interaccion} | producto: ${i.producto_id} | tienda: ${i.tienda_id}`);
      });
    }

    return res.status(200).json({
      success: true,
      investigacion: {
        productos_totales: productos?.length || 0,
        tiendas_mencionadas: Array.from(tiendaIds),
        primeros_productos: productos || [],
        ultimas_interacciones: interacciones || []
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
