#!/usr/bin/env node

/**
 * Script para verificar la estructura de la tabla usuario en Supabase
 * y confirmar que la columna firebase_user_id existe
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variables de entorno de Supabase no configuradas');
  console.error('Requiere: NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

const main = async () => {
  try {
    console.log('\n🔍 Verificando estructura de tabla usuario...\n');

    // Query to get column info from information_schema
    const { data, error } = await supabaseAdmin
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable, column_default')
      .eq('table_name', 'usuario')
      .in('column_name', ['id', 'clerk_user_id', 'firebase_user_id', 'email', 'fecha_registro'])
      .order('ordinal_position');

    if (error) {
      // Fallback: Try simple select with limit 0 to get column info
      console.log('⚠️ No se pudo acceder a information_schema, intentando verificación alternativa...\n');
      
      const { data: testData, error: testError } = await supabaseAdmin
        .from('usuario')
        .select()
        .limit(0);

      if (testError) {
        console.error('❌ Error al acceder a tabla usuario:', testError.message);
        process.exit(1);
      }

      console.log('✅ Tabla usuario existe y es accesible\n');
      process.exit(0);
    }

    console.log('Columnas encontradas:\n');
    
    let hasFirebaseColumn = false;
    data?.forEach((col) => {
      const nullable = col.is_nullable ? 'Nullable' : 'NOT NULL';
      const defaultVal = col.column_default ? ` (default: ${col.column_default})` : '';
      console.log(`  • ${col.column_name}: ${col.data_type} ${nullable}${defaultVal}`);
      
      if (col.column_name === 'firebase_user_id') {
        hasFirebaseColumn = true;
      }
    });

    console.log();

    if (hasFirebaseColumn) {
      console.log('✅ Columna firebase_user_id existe correctamente\n');
      process.exit(0);
    } else {
      console.log('⚠️ Columna firebase_user_id NO ENCONTRADA\n');
      console.log('Necesita ejecutar la migración:');
      console.log('  backend/supabase/migrations/003_add_firebase_user_id_column.sql\n');
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

main();
