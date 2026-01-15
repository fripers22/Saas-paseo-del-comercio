/**
 * Script para obtener la estructura exacta de las tablas vacías
 * intentando insertar registros de prueba
 */

import { supabaseAdmin } from './config/database.connection.config.js';

async function getTableSchema() {
  const tables = ['producto', 'categoria', 'etiqueta_tienda', 'etiqueta_producto', 
                  'imagen_tienda', 'imagen_productos', 'imagen_plazoleta', 
                  'valoracion_producto', 'caracteristicas'];

  for (const table of tables) {
    console.log(`\n━━━ ${table} ━━━`);
    
    // Intentar insertar un registro vacío para ver qué campos requiere
    const { data, error } = await supabaseAdmin
      .from(table)
      .insert({})
      .select();
    
    if (error) {
      console.log('Error message:', error.message);
      console.log('Details:', error.details);
      console.log('Hint:', error.hint);
      
      // Parsear el error para extraer los nombres de columnas
      if (error.message.includes('null value in column')) {
        const match = error.message.match(/null value in column "([^"]+)"/);
        if (match) {
          console.log(`Campo requerido encontrado: ${match[1]}`);
        }
      }
    }
  }
}

getTableSchema().then(() => process.exit(0)).catch(e => {
  console.error(e);
  process.exit(1);
});
