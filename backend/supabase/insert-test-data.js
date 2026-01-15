/**
 * Script para insertar datos de prueba en tablas vacías
 * Esto permitirá validar que los modelos tienen las columnas correctas
 */

import { supabaseAdmin } from './config/database.connection.config.js';

async function insertTestData() {
  console.log('🔧 Insertando datos de prueba...\n');

  try {
    // 1. Insertar categoría de prueba
    console.log('📦 Insertando categoría de prueba...');
    const { data: categoria, error: catError } = await supabaseAdmin
      .from('categoria')
      .insert({
        nombre: 'Electrónica',
        descripcion: 'Productos electrónicos',
        activa: true
      })
      .select()
      .single();

    if (catError) {
      console.error('❌ Error al insertar categoría:', catError.message);
    } else {
      console.log('✅ Categoría insertada:', categoria.id);
    }

    // 2. Insertar producto de prueba (necesita tienda_id)
    // Primero verificar si existe una tienda
    const { data: tiendas } = await supabaseAdmin
      .from('tienda')
      .select('id')
      .limit(1);

    if (tiendas && tiendas.length > 0 && categoria) {
      console.log('\n📦 Insertando producto de prueba...');
      const { data: producto, error: prodError } = await supabaseAdmin
        .from('producto')
        .insert({
          tienda_id: tiendas[0].id,
          nombre: 'Producto Test',
          categoria_id: categoria.id,
          precio_base: 99.99,
          cantidad: 10
        })
        .select()
        .single();

      if (prodError) {
        console.error('❌ Error al insertar producto:', prodError.message);
      } else {
        console.log('✅ Producto insertado:', producto.id);
      }
    } else {
      console.log('⚠️  No hay tiendas disponibles para insertar productos');
    }

    console.log('\n✅ Datos de prueba insertados correctamente');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
}

insertTestData()
  .then(() => {
    console.log('\n🎉 Proceso completado. Ahora ejecuta: npm run db:validate');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error fatal:', err);
    process.exit(1);
  });
