/**
 * Debug del endpoint de histÃ³rico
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

    console.log(`\nðŸ” DEBUG HISTÃ“RICO`);
    console.log(`â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”`);

    // Paso 1: Obtener usuario
    const { data: usuario, error: errorUsuario } = await supabaseAdmin
      .from('usuario')
      .select('id')
      .eq('clerk_user_id', clerkId)
      .maybeSingle();

    if (!usuario) {
      return res.status(500).json({ error: 'Usuario no encontrado', paso: 1 });
    }

    console.log(`âœ… Usuario: ${usuario.id}`);

    // Paso 2: Obtener tienda
    const tiendaId = 73;
    const { data: tienda, error: errorTienda } = await supabaseAdmin
      .from('tienda')
      .select('id')
      .eq('id', tiendaId)
      .eq('id_propietario', usuario.id)
      .single();

    if (!tienda) {
      return res.status(500).json({ error: 'Tienda no encontrada', paso: 2 });
    }

    console.log(`âœ… Tienda: ${tienda.id}`);

    // Paso 3: Definir fechas
    const fin = new Date().toISOString().split('T')[0];
    const inicio = new Date();
    inicio.setDate(inicio.getDate() - 30);
    const inicioStr = inicio.toISOString().split('T')[0];

    console.log(`ðŸ“… Rango: ${inicioStr} â†’ ${fin}`);

    // Paso 4: Intentar RPC
    console.log(`\n4ï¸âƒ£ Intentando RPC obtener_estadisticas_historico...`);
    const { data: rpcData, error: rpcError } = await supabaseAdmin.rpc('obtener_estadisticas_historico', {
      p_tienda_id: parseInt(tiendaId),
      p_fecha_inicio: inicioStr,
      p_fecha_fin: fin
    });

    if (rpcError) {
      console.log(`âš ï¸ RPC error: ${rpcError.message}`);
    } else {
      console.log(`âœ… RPC retornÃ³ ${rpcData?.length || 0} registros`);
    }

    // Paso 5: Obtener interacciones
    console.log(`\n5ï¸âƒ£ Obteniendo interacciones...`);
    const { data: interacciones, error: errorInter } = await supabaseAdmin
      .from('interaccion')
      .select('fecha_creacion, tipo_interaccion')
      .eq('tienda_id', parseInt(tiendaId))
      .gte('fecha_creacion', `${inicioStr}T00:00:00`)
      .lte('fecha_creacion', `${fin}T23:59:59`)
      .order('fecha_creacion', { ascending: true });

    if (errorInter) {
      console.error(`âŒ Error: ${errorInter.message}`);
      return res.status(500).json({ 
        error: 'Error obteniendo interacciones',
        detalles: errorInter.message,
        paso: 5
      });
    }

    console.log(`âœ… Interacciones encontradas: ${interacciones?.length || 0}`);

    // Paso 6: Agrupar datos
    console.log(`\n6ï¸âƒ£ Agrupando datos por fecha...`);
    const datosAgrupados = {};
    (interacciones || []).forEach(inter => {
      const fecha = inter.fecha_creacion?.split('T')[0];
      if (!fecha) return;
      
      if (!datosAgrupados[fecha]) {
        datosAgrupados[fecha] = {
          fecha,
          visualizaciones: 0,
          clicks_whatsapp: 0,
          compartidos: 0,
          clicks_instagram: 0,
          clicks_facebook: 0
        };
      }
      
      const tipo = inter.tipo_interaccion?.toLowerCase();
      if (tipo === 'visualizacion') {
        datosAgrupados[fecha].visualizaciones++;
      } else if (tipo === 'click_whatsapp') {
        datosAgrupados[fecha].clicks_whatsapp++;
      } else if (tipo === 'compartido') {
        datosAgrupados[fecha].compartidos++;
      } else if (tipo === 'click_instagram') {
        datosAgrupados[fecha].clicks_instagram++;
      } else if (tipo === 'click_facebook') {
        datosAgrupados[fecha].clicks_facebook++;
      }
    });

    console.log(`âœ… Fechas Ãºnicas agrupadas: ${Object.keys(datosAgrupados).length}`);

    // Paso 7: Generar array con todos los dÃ­as
    console.log(`\n7ï¸âƒ£ Generando array con todos los dÃ­as...`);
    const datosArray = [];
    const fechaActual = new Date(inicioStr);
    const fechaFinal = new Date(fin);
    
    let diasGenerados = 0;
    while (fechaActual <= fechaFinal) {
      const fechaStr = fechaActual.toISOString().split('T')[0];
      datosArray.push(datosAgrupados[fechaStr] || {
        fecha: fechaStr,
        visualizaciones: 0,
        clicks_whatsapp: 0,
        compartidos: 0,
        clicks_instagram: 0,
        clicks_facebook: 0
      });
      diasGenerados++;
      fechaActual.setDate(fechaActual.getDate() + 1);
    }

    console.log(`âœ… DÃ­as generados: ${diasGenerados}`);
    console.log(`âœ… Primer dÃ­a: ${datosArray[0]?.fecha}`);
    console.log(`âœ… Ãšltimo dÃ­a: ${datosArray[datosArray.length - 1]?.fecha}`);

    console.log(`\nâ”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”\n`);

    return res.status(200).json({
      success: true,
      debug: {
        usuario_id: usuario.id,
        tienda_id: tiendaId,
        rango: { inicio: inicioStr, fin },
        rpc: { error: rpcError?.message || null, registros: rpcData?.length || 0 },
        interacciones: interacciones?.length || 0,
        datos_agrupados: Object.keys(datosAgrupados).length,
        dias_generados: diasGenerados,
        primeros_datos: datosArray.slice(0, 3),
        ultimos_datos: datosArray.slice(-3)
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

