/**
 * Script para verificar si las variantes de imágenes existen en la BD
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkVariants() {
  console.log('\n🔍 VERIFICACIÓN DE VARIANTES DE IMÁGENES\n');

  // 1. Verificar imagen_tienda
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📦 IMAGEN_TIENDA (logos de tiendas)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  const { data: tiendas } = await supabase
    .from('imagen_tienda')
    .select('id, url_imagen, url_thumb, url_medium, url_large, tipo_imagen')
    .eq('tipo_imagen', 'logo')
    .limit(5);

  tiendas?.forEach(img => {
    console.log(`ID ${img.id}:`);
    console.log(`  url_imagen: ${img.url_imagen ? '✅ ' + img.url_imagen.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_thumb:  ${img.url_thumb ? '✅ ' + img.url_thumb.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_medium: ${img.url_medium ? '✅ ' + img.url_medium.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_large:  ${img.url_large ? '✅ ' + img.url_large.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log('');
  });

  // Estadísticas
  const { count: totalTiendas } = await supabase
    .from('imagen_tienda')
    .select('*', { count: 'exact', head: true })
    .eq('tipo_imagen', 'logo');

  const { count: conThumb } = await supabase
    .from('imagen_tienda')
    .select('*', { count: 'exact', head: true })
    .eq('tipo_imagen', 'logo')
    .not('url_thumb', 'is', null);

  console.log(`📊 Total logos de tiendas: ${totalTiendas}`);
  console.log(`   Con url_thumb: ${conThumb} (${((conThumb/totalTiendas)*100).toFixed(1)}%)`);
  console.log(`   Sin url_thumb: ${totalTiendas - conThumb} (${(((totalTiendas - conThumb)/totalTiendas)*100).toFixed(1)}%)\n`);

  // 2. Verificar imagen_plazoleta
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📦 IMAGEN_PLAZOLETA (iconos de plazoletas)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const { data: plazoletas } = await supabase
    .from('imagen_plazoleta')
    .select('id, url_imagen, url_thumb, url_medium, url_large, tipo_imagen')
    .eq('tipo_imagen', 'principal')
    .limit(5);

  plazoletas?.forEach(img => {
    console.log(`ID ${img.id}:`);
    console.log(`  url_imagen: ${img.url_imagen ? '✅ ' + img.url_imagen.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_thumb:  ${img.url_thumb ? '✅ ' + img.url_thumb.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_medium: ${img.url_medium ? '✅ ' + img.url_medium.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_large:  ${img.url_large ? '✅ ' + img.url_large.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log('');
  });

  // Estadísticas
  const { count: totalPlazoletas } = await supabase
    .from('imagen_plazoleta')
    .select('*', { count: 'exact', head: true })
    .eq('tipo_imagen', 'principal');

  const { count: conThumbP } = await supabase
    .from('imagen_plazoleta')
    .select('*', { count: 'exact', head: true })
    .eq('tipo_imagen', 'principal')
    .not('url_thumb', 'is', null);

  console.log(`📊 Total iconos de plazoletas: ${totalPlazoletas}`);
  console.log(`   Con url_thumb: ${conThumbP} (${((conThumbP/totalPlazoletas)*100).toFixed(1)}%)`);
  console.log(`   Sin url_thumb: ${totalPlazoletas - conThumbP} (${(((totalPlazoletas - conThumbP)/totalPlazoletas)*100).toFixed(1)}%)\n`);

  // 3. Verificar imagen_productos
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📦 IMAGEN_PRODUCTOS');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const { data: productos } = await supabase
    .from('imagen_productos')
    .select('id, url_imagen, url_thumb, url_medium, url_large')
    .limit(3);

  productos?.forEach(img => {
    console.log(`ID ${img.id}:`);
    console.log(`  url_imagen: ${img.url_imagen ? '✅ ' + img.url_imagen.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_thumb:  ${img.url_thumb ? '✅ ' + img.url_thumb.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_medium: ${img.url_medium ? '✅ ' + img.url_medium.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log(`  url_large:  ${img.url_large ? '✅ ' + img.url_large.substring(0, 60) + '...' : '❌ NULL'}`);
    console.log('');
  });

  // Estadísticas
  const { count: totalProductos } = await supabase
    .from('imagen_productos')
    .select('*', { count: 'exact', head: true });

  const { count: conThumbProd } = await supabase
    .from('imagen_productos')
    .select('*', { count: 'exact', head: true })
    .not('url_thumb', 'is', null);

  console.log(`📊 Total imágenes de productos: ${totalProductos}`);
  console.log(`   Con url_thumb: ${conThumbProd} (${((conThumbProd/totalProductos)*100).toFixed(1)}%)`);
  console.log(`   Sin url_thumb: ${totalProductos - conThumbProd} (${(((totalProductos - conThumbProd)/totalProductos)*100).toFixed(1)}%)\n`);
}

checkVariants().catch(console.error);
