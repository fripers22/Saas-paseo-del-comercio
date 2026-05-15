/**
 * Diagnostica el flujo completo del dashboard (tiendaId â†’ KPIs â†’ datos)
 */

import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    console.log(`\nðŸ“Š DIAGNOSTICO DASHBOARD - FLUJO COMPLETO`);
    console.log(`â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”`);
    console.log(`Clerk ID: ${clerkId}`);

    // PASO 1: Obtener usuario
    console.log(`\n1ï¸âƒ£ Buscando usuario en Supabase...`);
    const { data: usuario, error: errorUsuario } = await supabaseAdmin
      .from('usuario')
      .select('id, nombre_completo, email')
      .eq('clerk_user_id', clerkId)
      .maybeSingle();

    if (errorUsuario || !usuario) {
      console.error('âŒ Usuario no encontrado');
      return res.status(500).json({
        success: false,
        error: 'Usuario no encontrado',
        paso: 1
      });
    }

    console.log(`âœ… Usuario encontrado: ID ${usuario.id} - ${usuario.nombre_completo}`);

    // PASO 2: Obtener tiendas del usuario
    console.log(`\n2ï¸âƒ£ Buscando tiendas del usuario ID ${usuario.id}...`);
    const { data: tiendas, error: errorTiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda, id_propietario')
      .eq('id_propietario', usuario.id);

    if (errorTiendas) {
      console.error('âŒ Error obteniendo tiendas:', errorTiendas);
      return res.status(500).json({
        success: false,
        error: errorTiendas.message,
        paso: 2
      });
    }

    console.log(`âœ… Tiendas encontradas: ${tiendas?.length || 0}`);
    tiendas?.forEach(t => {
      console.log(`   - Tienda ${t.id}: ${t.nombre_tienda}`);
    });

    if (!tiendas || tiendas.length === 0) {
      return res.status(500).json({
        success: false,
        error: 'Usuario sin tiendas',
        paso: 2
      });
    }

    // PASO 3: Obtener la primer tienda
    const tiendaId = tiendas[0].id;
    console.log(`\n3ï¸âƒ£ Usando tienda: ${tiendaId}`);

    // PASO 4: Obtener KPIs
    console.log(`\n4ï¸âƒ£ Obteniendo KPIs para tienda ${tiendaId}...`);

    // Calcular fechas para Ãºltimos 30 dÃ­as
    const fechaFin = new Date().toISOString().split('T')[0];
    const fechaInicio = new Date();
    fechaInicio.setDate(fechaInicio.getDate() - 30);
    const fechaInicioStr = fechaInicio.toISOString().split('T')[0];

    console.log(`   Rango: ${fechaInicioStr} â†’ ${fechaFin}`);

    // 4a. Intentar con RPC
    console.log(`   4aï¸âƒ£ Intentando con RPC obtener_kpis_tienda...`);
    const { data: kpisRpc, error: errorRpc } = await supabaseAdmin.rpc('obtener_kpis_tienda', {
      p_tienda_id: tiendaId,
      p_fecha_inicio: fechaInicioStr,
      p_fecha_fin: fechaFin
    });

    if (errorRpc) {
      console.log(`   âš ï¸ RPC fallÃ³: ${errorRpc.message}`);
    } else {
      console.log(`   âœ… RPC retornÃ³:`, kpisRpc);
    }

    // 4b. Fallback: Obtener de tabla producto
    console.log(`   4bï¸âƒ£ Obteniendo fallback de tabla producto...`);
    const { data: productos, error: errorProductos } = await supabaseAdmin
      .from('producto')
      .select('total_visualizaciones, total_clicks_whatsapp, total_compartidos, total_clicks_instagram, total_clicks_facebook')
      .eq('tienda_id', tiendaId);

    if (errorProductos) {
      console.error(`   âŒ Error: ${errorProductos.message}`);
      return res.status(500).json({
        success: false,
        error: errorProductos.message,
        paso: 4
      });
    }

    console.log(`   âœ… Productos encontrados: ${productos?.length || 0}`);

    // Calcular totales
    const totales = (productos || []).reduce((acc, prod) => ({
      total_visualizaciones: acc.total_visualizaciones + (prod.total_visualizaciones || 0),
      total_clicks_whatsapp: acc.total_clicks_whatsapp + (prod.total_clicks_whatsapp || 0),
      total_compartidos: acc.total_compartidos + (prod.total_compartidos || 0),
      total_clicks_instagram: acc.total_clicks_instagram + (prod.total_clicks_instagram || 0),
      total_clicks_facebook: acc.total_clicks_facebook + (prod.total_clicks_facebook || 0)
    }), { 
      total_visualizaciones: 0, 
      total_clicks_whatsapp: 0, 
      total_compartidos: 0,
      total_clicks_instagram: 0,
      total_clicks_facebook: 0
    });

    const tasa_contacto = totales.total_visualizaciones > 0
      ? ((totales.total_clicks_whatsapp / totales.total_visualizaciones) * 100).toFixed(2)
      : 0;

    console.log(`   ðŸ“Š Totales calculados:`, { ...totales, tasa_contacto });

    // PASO 5: Obtener datos de interacciones (debugging)
    console.log(`\n5ï¸âƒ£ Datos adicionales...`);
    const { data: interacciones, error: errorInteracciones } = await supabaseAdmin
      .from('interaccion')
      .select('id, tipo, tienda_id, producto_id, fecha_creacion')
      .eq('tienda_id', tiendaId)
      .limit(10);

    console.log(`   Ãšltimas interacciones para tienda ${tiendaId}: ${interacciones?.length || 0}`);

    console.log(`\nâ”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”\n`);

    return res.status(200).json({
      success: true,
      diagnostico: {
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre_completo,
          email: usuario.email
        },
        tienda: {
          id: tiendaId,
          nombre: tiendas[0].nombre_tienda,
          total_tiendas: tiendas.length
        },
        kpis: {
          ...totales,
          tasa_contacto: parseFloat(tasa_contacto)
        },
        productos: {
          total: productos?.length || 0,
          con_datos: (productos || []).filter(p => 
            p.total_visualizaciones > 0 || 
            p.total_clicks_whatsapp > 0 || 
            p.total_compartidos > 0
          ).length
        },
        interacciones: {
          ultimas: interacciones?.length || 0
        },
        resumen: {
          datos_presentes: totales.total_visualizaciones > 0 || totales.total_clicks_whatsapp > 0,
          razon_si_cero: totales.total_visualizaciones === 0 ? 'No hay visualizaciones en productos' : 'N/A'
        }
      }
    });

  } catch (error) {
    console.error('âŒ Error:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message,
      details: undefined
    });
  }
}

