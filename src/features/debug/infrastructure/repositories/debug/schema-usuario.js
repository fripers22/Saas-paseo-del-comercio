/**
 * Inspecciona la estructura de la tabla 'usuario' en Supabase
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    console.log('🔍 INSPECCIONANDO SCHEMA DE TABLA "usuario"');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // 1. Obtener información de las columnas
    const { data: columnas, error: errorSchema } = await supabaseAdmin
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'usuario')
      .eq('table_schema', 'public');

    if (errorSchema) {
      console.log('ℹ️ Método 1 falló, intentando método alternativo...');
      
      // Intentar obtener un registro de ejemplo para ver la estructura
      const { data: ejemplos, error: errorEjemplo } = await supabaseAdmin
        .from('usuario')
        .select('*')
        .limit(3);

      if (errorEjemplo) {
        return res.status(500).json({
          success: false,
          error: errorEjemplo.message
        });
      }

      console.log('📋 Registros de ejemplo encontrados:');
      ejemplos.forEach((registro, i) => {
        console.log(`\nRegistro ${i + 1}:`);
        console.log(JSON.stringify(registro, null, 2));
      });

      return res.json({
        success: true,
        metodo: 'ejemplo_records',
        registros: ejemplos.length > 0 ? ejemplos : [],
        columnas: ejemplos.length > 0 ? Object.keys(ejemplos[0]) : []
      });
    }

    console.log('✅ Columnas de la tabla "usuario":');
    columnas.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type} ${col.is_nullable ? '(nullable)' : '(NOT NULL)'}`);
    });

    return res.json({
      success: true,
      metodo: 'schema_columns',
      columnas,
      total: columnas.length
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
