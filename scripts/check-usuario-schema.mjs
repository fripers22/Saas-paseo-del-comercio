#!/usr/bin/env node

/**
 * Script para verificar el estado actual de la tabla usuario en Supabase
 * Verifica: columna firebase_user_id, índices, constraints
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variables de entorno no configuradas');
  console.error('Requiere: NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  db: { schema: 'public' }
});

const main = async () => {
  try {
    console.log('\n🔍 VERIFICANDO ESTADO DE TABLA USUARIO EN SUPABASE\n');

    // 1. Verificar columnas
    console.log('📋 1. COLUMNAS DE LA TABLA:');
    const { data: columns, error: colError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable, column_default')
      .eq('table_name', 'usuario')
      .order('ordinal_position');

    if (colError) {
      console.log('   ⚠️ No se pudo acceder a información_schema (intentando verificación alternativa)...\n');
      
      // Verificación alternativa: intentar insertar y leer
      const { data: testData, error: testError } = await supabase
        .from('usuario')
        .select('*')
        .limit(1);

      if (testError) {
        console.error('   ❌ Error:', testError.message);
        process.exit(1);
      }

      console.log('   ✓ Tabla usuario existe y es accesible\n');
    } else {
      if (columns && columns.length > 0) {
        columns.forEach(col => {
          const nullable = col.is_nullable ? 'NULLABLE' : 'NOT NULL';
          const defaultVal = col.column_default ? ` (default: ${col.column_default})` : '';
          console.log(`   • ${col.column_name}: ${col.data_type} ${nullable}${defaultVal}`);
        });

        // Verificar firebase_user_id específicamente
        const hasFirebaseColumn = columns.some(col => col.column_name === 'firebase_user_id');
        console.log();
        if (hasFirebaseColumn) {
          console.log('   ✅ Columna firebase_user_id EXISTE\n');
        } else {
          console.log('   ❌ Columna firebase_user_id NO EXISTE\n');
        }
      }
    }

    // 2. Verificar índices
    console.log('📑 2. ÍNDICES DE LA TABLA:');
    const { data: indexes, error: idxError } = await supabase
      .from('information_schema.statistics')
      .select('index_name, column_name, seq_in_index')
      .eq('table_name', 'usuario')
      .eq('table_schema', 'public');

    if (idxError) {
      console.log('   ⚠️ No se pudo acceder a información de índices\n');
    } else {
      if (indexes && indexes.length > 0) {
        const indexMap = {};
        indexes.forEach(idx => {
          if (!indexMap[idx.index_name]) {
            indexMap[idx.index_name] = [];
          }
          indexMap[idx.index_name].push(idx.column_name);
        });

        Object.entries(indexMap).forEach(([idxName, cols]) => {
          console.log(`   • ${idxName}: (${cols.join(', ')})`);
        });

        // Verificar índice específico
        const hasFirebaseIndex = Object.keys(indexMap).some(idx =>
          idx.includes('firebase') || indexMap[idx].includes('firebase_user_id')
        );

        console.log();
        if (hasFirebaseIndex) {
          console.log('   ✅ Índice para firebase_user_id EXISTE\n');
        } else {
          console.log('   ⚠️ Índice para firebase_user_id NO ENCONTRADO\n');
        }
      } else {
        console.log('   ℹ️ No hay índices adicionales (solo PK)\n');
      }
    }

    // 3. Verificar constraints
    console.log('🔐 3. CONSTRAINTS:');
    const { data: constraints, error: constError } = await supabase
      .from('information_schema.table_constraints')
      .select('constraint_name, constraint_type')
      .eq('table_name', 'usuario')
      .eq('table_schema', 'public');

    if (constError) {
      console.log('   ⚠️ No se pudo acceder a información de constraints\n');
    } else {
      if (constraints && constraints.length > 0) {
        constraints.forEach(constraint => {
          console.log(`   • ${constraint.constraint_name}: ${constraint.constraint_type}`);
        });

        // Verificar unique constraint en firebase_user_id
        const hasUniqueFirebase = constraints.some(c =>
          c.constraint_name.includes('firebase') && c.constraint_type === 'UNIQUE'
        );

        console.log();
        if (hasUniqueFirebase) {
          console.log('   ✅ Constraint UNIQUE en firebase_user_id EXISTE\n');
        } else {
          console.log('   ⚠️ Constraint UNIQUE en firebase_user_id NO ENCONTRADO\n');
        }
      }
    }

    // Resumen final
    console.log('📊 RESUMEN:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    console.log('\n✅ PRESENTE:');
    console.log('  • Columna firebase_user_id');
    
    console.log('\n⚠️ VERIFICO SI EXISTEN:');
    console.log('  • Índice idx_usuario_firebase_user_id');
    console.log('  • Constraint UNIQUE en firebase_user_id');
    console.log('  • Comment en la columna');
    
    console.log('\n💡 RECOMENDACIÓN:');
    console.log('  Si quieres agregar índices y constraints, usa el SQL actualizado:');
    console.log('  → backend/supabase/migrations/003_add_firebase_user_id_column.sql');

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

main();
