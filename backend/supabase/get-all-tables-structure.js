/**
 * Script para obtener la estructura completa de todas las tablas
 */

import { supabaseAdmin } from './config/database.connection.config.js';

async function getAllTablesStructure() {
  console.log('🔍 Obteniendo estructura completa de todas las tablas...\n');

  const tables = [
    'tienda',
    'producto', 
    'categoria',
    'usuario',
    'horario',
    'etiqueta_tienda',
    'etiqueta_producto',
    'imagen_tienda',
    'imagen_productos',
    'imagen_plazoleta',
    'plazoleta',
    'valoracion_producto',
    'caracteristicas'
  ];

  const structures = {};

  for (const tableName of tables) {
    console.log(`\n📊 Consultando tabla: ${tableName}`);
    console.log('─'.repeat(60));
    
    try {
      // Intentar obtener todos los datos para ver columnas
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
        const columns = Object.keys(data[0]).map(col => {
          const value = data[0][col];
          const type = value === null ? 'unknown' : typeof value;
          return { name: col, type };
        });
        
        structures[tableName] = columns;
        
        console.log(`  📋 Columnas (${columns.length}):`);
        columns.forEach(col => {
          console.log(`     - ${col.name}: ${col.type}`);
        });
      } else {
        // Si no hay datos, intentar una consulta SQL para obtener la estructura
        console.log(`  ⚠️  Tabla vacía, consultando esquema...`);
        
        // Consultar la tabla information_schema
        const { data: schemaData, error: schemaError } = await supabaseAdmin.rpc('exec_sql', {
          query: `
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = '${tableName}' 
            AND table_schema = 'public'
            ORDER BY ordinal_position;
          `
        });

        if (!schemaError && schemaData) {
          const columns = schemaData.map(col => ({
            name: col.column_name,
            type: col.data_type
          }));
          structures[tableName] = columns;
          console.log(`  📋 Columnas (${columns.length}):`);
          columns.forEach(col => {
            console.log(`     - ${col.name}: ${col.type}`);
          });
        }
      }
    } catch (err) {
      console.log(`  ❌ Error inesperado: ${err.message}`);
    }
  }

  console.log('\n\n' + '='.repeat(60));
  console.log('📝 RESUMEN DE ESTRUCTURAS');
  console.log('='.repeat(60));
  
  Object.entries(structures).forEach(([table, columns]) => {
    console.log(`\n${table}: ${columns.length} columnas`);
    console.log(JSON.stringify(columns, null, 2));
  });

  return structures;
}

// Ejecutar
getAllTablesStructure()
  .then(() => {
    console.log('\n✅ Proceso completado');
    process.exit(0);
  })
  .catch(err => {
    console.error('\n❌ Error:', err.message);
    process.exit(1);
  });
