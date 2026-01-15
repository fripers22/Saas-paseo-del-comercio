/**
 * Script para obtener la estructura de las tablas de Supabase
 */

import { supabaseAdmin } from './config/database.connection.config.js';

async function getTableStructure() {
  console.log('🔍 Consultando estructura de la base de datos...\n');

  // Consulta para obtener todas las tablas
  const { data: tables, error: tablesError } = await supabaseAdmin
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'public')
    .order('table_name');

  if (tablesError) {
    // Si falla, intentamos con una query raw
    const { data, error } = await supabaseAdmin.rpc('exec_sql', {
      sql: `
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
        ORDER BY table_name;
      `
    });
    
    if (error) {
      console.log('⚠️  No se pudo acceder a information_schema, intentando método alternativo...\n');
      await getStructureAlternative();
      return;
    }
  }

  // Para cada tabla, obtener sus columnas
  const tablesToCheck = ['tienda', 'producto', 'categoria', 'usuario', 'horario'];
  
  for (const tableName of tablesToCheck) {
    console.log(`\n📊 Tabla: ${tableName}`);
    console.log('─'.repeat(50));
    
    const { data, error } = await supabaseAdmin
      .from(tableName)
      .select('*')
      .limit(1);

    if (error) {
      console.log(`  ❌ Error: ${error.message}`);
      continue;
    }

    if (data && data.length > 0) {
      const columns = Object.keys(data[0]);
      console.log(`  ✅ Columnas encontradas (${columns.length}):`);
      columns.forEach(col => {
        const value = data[0][col];
        const type = typeof value === 'number' ? 'number' : 
                     typeof value === 'boolean' ? 'boolean' :
                     value === null ? 'null' : 'string';
        console.log(`     - ${col} (${type})`);
      });
    } else {
      console.log(`  ⚠️  Tabla existe pero está vacía`);
      // Intentar obtener estructura de otra forma
      const { data: schema, error: schemaError } = await supabaseAdmin
        .from(tableName)
        .select('*')
        .limit(0);
      
      if (!schemaError) {
        console.log(`  📋 Estructura de columnas disponible`);
      }
    }
  }
}

async function getStructureAlternative() {
  console.log('🔄 Intentando método alternativo...\n');
  
  const tables = ['tienda', 'producto', 'categoria', 'usuario', 'horario'];
  
  for (const tableName of tables) {
    console.log(`\n📊 Tabla: ${tableName}`);
    console.log('─'.repeat(50));
    
    try {
      // Intentar un select simple
      const { data, error, count } = await supabaseAdmin
        .from(tableName)
        .select('*', { count: 'exact' })
        .limit(1);

      if (error) {
        console.log(`  ❌ Error: ${error.message}`);
        continue;
      }

      console.log(`  ✅ Tabla existe (${count || 0} registros)`);
      
      if (data && data.length > 0) {
        const columns = Object.keys(data[0]);
        console.log(`  📋 Columnas (${columns.length}):`);
        columns.forEach(col => {
          const value = data[0][col];
          const type = value === null ? 'null' : typeof value;
          console.log(`     - ${col}: ${type}`);
        });
      } else {
        console.log(`  ⚠️  Sin datos para inferir columnas`);
      }
    } catch (err) {
      console.log(`  ❌ Error: ${err.message}`);
    }
  }
}

// Ejecutar
getTableStructure()
  .then(() => {
    console.log('\n\n✅ Consulta completada');
    process.exit(0);
  })
  .catch(err => {
    console.error('\n❌ Error:', err.message);
    process.exit(1);
  });
