/**
 * =========================================
 * API: TEST DEL TRIGGER DE TIENDA
 * =========================================
 * 
 * Endpoint para probar si el trigger trigger_actualizar_contadores_tienda
 * está funcionando correctamente.
 * 
 * Realiza:
 * 1. Obtiene una tienda aleatoria
 * 2. Inserta una interacción de prueba (visita_tienda)
 * 3. Verifica si el contador se incrementó
 * 4. Retorna el resultado
 * 
 * @route GET /api/debug/test-tienda-trigger
 * @access Public (debug)
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    // 1. Obtener una tienda que tenga interacciones
    const { data: tiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre, total_visitas, total_contactos_whatsapp')
      .limit(1);

    if (!tiendas || tiendas.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No hay tiendas en la BD'
      });
    }

    const tienda = tiendas[0];
    const tiendasIdTest = tienda.id;
    const contadorAntes = tienda.total_visitas || 0;

    console.log(`\n🧪 TEST TRIGGER DE TIENDA`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Tienda: ${tienda.nombre} (ID: ${tiendasIdTest})`);
    console.log(`Contador ANTES: ${contadorAntes}`);

    // 2. Insertar interacción de prueba
    const { data: insertResult, error: insertError } = await supabaseAdmin
      .from('interaccion')
      .insert([{
        tipo_interaccion: 'visita_tienda',
        tienda_id: tiendasIdTest,
        sesion_id: `test-${Date.now()}`,
        dispositivo: 'test'
      }])
      .select();

    if (insertError) {
      console.error('❌ Error al insertar interacción:', insertError);
      return res.status(500).json({
        success: false,
        error: 'Error al insertar interacción de prueba',
        details: insertError.message
      });
    }

    console.log(`✅ Interacción insertada`);

    // 3. Esperar un momento y verificar si se actualizó
    await new Promise(resolve => setTimeout(resolve, 500));

    const { data: tiendaAhora } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre, total_visitas, total_contactos_whatsapp, fecha_ultima_visita')
      .eq('id', tiendasIdTest)
      .single();

    const contadorDespues = tiendaAhora?.total_visitas || 0;
    const incremento = contadorDespues - contadorAntes;

    console.log(`Contador DESPUÉS: ${contadorDespues}`);
    console.log(`Incremento: ${incremento}`);

    if (incremento > 0) {
      console.log(`✅ TRIGGER FUNCIONANDO CORRECTAMENTE!`);
    } else {
      console.log(`❌ TRIGGER NO FUNCIONÓ - El contador no se incrementó`);
    }

    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    return res.status(200).json({
      success: true,
      test_resultado: {
        tienda: tienda.nombre,
        tienda_id: tiendasIdTest,
        contador_antes: contadorAntes,
        contador_despues: contadorDespues,
        incremento: incremento,
        trigger_funciona: incremento > 0 ? '✅ SÍ' : '❌ NO',
        timestamp_actualizacion: tiendaAhora?.fecha_ultima_visita || null
      },
      diagnostico: incremento > 0
        ? {
            status: 'OK',
            mensaje: 'El trigger está funcionando correctamente! Los contadores se actualizan quando se insertan interacciones.',
            siguiente: 'Los datos del dashboard deberían mostrarse correctamente'
          }
        : {
            status: 'ERROR',
            mensaje: 'El trigger NO está funcionando! El contador no se incrementó.',
            siguiente: 'Ejecuta SETUP_TIENDA_TRIGGERS.sql en Supabase para crear/recrear el trigger'
          }
    });

  } catch (error) {
    console.error('❌ Error en test:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
