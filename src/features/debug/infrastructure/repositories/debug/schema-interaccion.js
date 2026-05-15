/**
 * Inspecciona la estructura de la tabla interaccion
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    console.log(`\n🔍 INSPECCIONANDO TABLA "interaccion"`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    // Obtener algunos registros de ejemplo
    const { data: registros, error: errorRegistros } = await supabaseAdmin
      .from('interaccion')
      .select('*')
      .limit(5);

    if (errorRegistros) {
      console.error('❌ Error:', errorRegistros.message);
      return res.status(500).json({
        success: false,
        error: errorRegistros.message
      });
    }

    console.log(`✅ Registros obtenidos: ${registros?.length || 0}`);
    
    if (registros && registros.length > 0) {
      console.log(`\n📋 Columnas encontradas:`);
      const columnas = Object.keys(registros[0]);
      columnas.forEach(col => {
        console.log(`  - ${col}`);
      });

      console.log(`\n📊 Primer registro de ejemplo:`);
      console.log(JSON.stringify(registros[0], null, 2));
    }

    return res.status(200).json({
      success: true,
      columnas: registros && registros.length > 0 ? Object.keys(registros[0]) : [],
      registros: registros || [],
      total: registros?.length || 0
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
