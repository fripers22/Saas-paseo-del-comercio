/**
 * Script de diagnóstico: Verificar productos sin nombre
 * 
 * Este script busca productos con nombre vacío o NULL en la base de datos
 * y muestra información detallada para debugging.
 * 
 * Uso: node scripts/check-products-without-name.js
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../.env.local') });

// Cliente admin de Supabase
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

async function checkProductsWithoutName() {
  console.log('🔍 Buscando productos sin nombre...\n');

  try {
    // 1. Buscar productos con nombre NULL o vacío
    const { data: productosProblematicos, error } = await supabaseAdmin
      .from('producto')
      .select(`
        id,
        nombre,
        descripcion,
        precio_base,
        cantidad,
        tienda_id,
        categoria_id,
        estado_producto,
        fecha_creacion,
        fecha_actualizacion
      `)
      .or('nombre.is.null,nombre.eq.')
      .order('fecha_creacion', { ascending: false })
      .limit(20);

    if (error) {
      console.error('❌ Error al consultar productos:', error);
      return;
    }

    if (productosProblematicos.length === 0) {
      console.log('✅ No se encontraron productos sin nombre');
      
      // Mostrar los últimos 5 productos para referencia
      const { data: ultimosProductos } = await supabaseAdmin
        .from('producto')
        .select('id, nombre, tienda_id, fecha_creacion')
        .order('fecha_creacion', { ascending: false })
        .limit(5);
      
      console.log('\n📦 Últimos 5 productos creados:');
      ultimosProductos.forEach((p, i) => {
        console.log(`  ${i + 1}. ID: ${p.id} | Nombre: "${p.nombre}" | Tienda: ${p.tienda_id} | Fecha: ${p.fecha_creacion}`);
      });
      
      return;
    }

    console.log(`⚠️ Se encontraron ${productosProblematicos.length} productos sin nombre:\n`);

    for (const producto of productosProblematicos) {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`📍 Producto ID: ${producto.id}`);
      console.log(`   Nombre: ${producto.nombre === null ? 'NULL' : '""'} (vacío)`);
      console.log(`   Descripción: ${producto.descripcion?.substring(0, 50) || 'N/A'}${producto.descripcion?.length > 50 ? '...' : ''}`);
      console.log(`   Precio: $${producto.precio_base || 0}`);
      console.log(`   Stock: ${producto.cantidad || 0}`);
      console.log(`   Tienda ID: ${producto.tienda_id}`);
      console.log(`   Categoría ID: ${producto.categoria_id}`);
      console.log(`   Estado: ${producto.estado_producto}`);
      console.log(`   Creado: ${producto.fecha_creacion}`);
      
      // Verificar imágenes
      const { data: imagenes } = await supabaseAdmin
        .from('imagen_productos')
        .select('id, url_imagen, url_thumb, tipo_imagen, orden')
        .eq('id_producto', producto.id)
        .eq('activa', true);
      
      console.log(`   Imágenes: ${imagenes?.length || 0}`);
      if (imagenes && imagenes.length > 0) {
        imagenes.forEach((img, i) => {
          console.log(`     ${i + 1}. Orden ${img.orden} | Tipo: ${img.tipo_imagen} | Thumb: ${img.url_thumb ? '✓' : '✗'}`);
        });
      }
      console.log('');
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('🔧 Solución sugerida:');
    console.log('1. Si estos productos fueron creados por error, elimínalos:');
    console.log('   DELETE FROM producto WHERE nombre IS NULL OR nombre = \'\';');
    console.log('');
    console.log('2. Si quieres conservarlos, actualiza el nombre:');
    console.log('   UPDATE producto SET nombre = \'Producto sin nombre\' WHERE nombre IS NULL OR nombre = \'\';');
    console.log('');
    console.log('3. Verifica que el campo "nombre_producto" del formulario esté funcionando correctamente.');

  } catch (error) {
    console.error('❌ Error inesperado:', error);
  }
}

// Ejecutar el script
checkProductsWithoutName()
  .then(() => {
    console.log('\n✅ Script completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  });
