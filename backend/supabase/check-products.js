/**
 * Script para verificar productos en la base de datos
 */

import 'dotenv/config';
import { supabaseAdmin } from './config/supabase.client.config.js';

async function checkProducts() {
  console.log('🔍 Verificando productos en la base de datos...\n');

  try {
    // 1. Consultar todos los productos
    const { data: allProducts, error: allError } = await supabaseAdmin
      .from('producto')
      .select('*');

    if (allError) {
      console.error('❌ Error al consultar productos:', allError);
      return;
    }

    console.log(`📊 Total de productos: ${allProducts.length}\n`);

    if (allProducts.length > 0) {
      console.log('Productos encontrados:');
      allProducts.forEach(p => {
        console.log(`  - ID: ${p.id}, Nombre: ${p.nombre}, Estado: ${p.estado_producto}, Categoría: ${p.categoria_id}, Tienda: ${p.tienda_id}`);
      });
      console.log('');
    }

    // 2. Consultar productos publicados
    const { data: publishedProducts, error: pubError } = await supabaseAdmin
      .from('producto')
      .select('*')
      .eq('estado_producto', 'publicado');

    if (pubError) {
      console.error('❌ Error al consultar productos publicados:', pubError);
      return;
    }

    console.log(`✅ Productos publicados: ${publishedProducts.length}\n`);

    // 3. Consultar imágenes de productos
    const { data: images, error: imgError } = await supabaseAdmin
      .from('imagen_productos')
      .select('*');

    if (imgError) {
      console.error('❌ Error al consultar imágenes:', imgError);
      return;
    }

    console.log(`🖼️  Total de imágenes: ${images.length}\n`);

    if (images.length > 0) {
      console.log('Imágenes encontradas:');
      images.forEach(img => {
        console.log(`  - ID: ${img.id}, Producto: ${img.id_producto}, URL: ${img.url_imagen}, Activa: ${img.activa}, Orden: ${img.orden}`);
      });
      console.log('');
    }

    // 4. Hacer la query completa como en el API (actualizada)
    console.log('🔎 Probando query del API actualizada (con JOIN)...\n');
    
    const { data: apiQuery, error: apiError } = await supabaseAdmin
      .from('producto')
      .select(`
        id,
        nombre,
        precio_base,
        calificacion_promedio,
        total_valoracion,
        categoria_id,
        tienda_id,
        imagen_productos!left (
          id,
          url_imagen,
          orden,
          activa
        )
      `)
      .eq('estado_producto', 'publicado');

    if (apiError) {
      console.error('❌ Error en query del API:', apiError);
    } else {
      console.log(`✅ Query del API retornó ${apiQuery.length} productos:`);
      console.log(JSON.stringify(apiQuery, null, 2));
    }

  } catch (error) {
    console.error('❌ Error general:', error);
  }
}

checkProducts();
