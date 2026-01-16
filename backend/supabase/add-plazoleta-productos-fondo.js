/**
 * Script para agregar imágenes de fondo de productos a las plazoletas
 * Tipo: 'plazoleta_productos_fondo'
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../../.env.local') });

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

async function addProductosFondoImages() {
  console.log('🖼️  Agregando imágenes de fondo para sección de productos...\n');

  // Primero, obtener todas las plazoletas con sus slugs
  const { data: plazoletas, error: plazoletasError } = await supabaseAdmin
    .from('plazoleta')
    .select('id, nombre, slug');

  if (plazoletasError) {
    console.error('❌ Error al obtener plazoletas:', plazoletasError);
    return;
  }

  console.log(`📍 Plazoletas encontradas: ${plazoletas.length}\n`);

  // Mapeo de slugs a rutas de imágenes
  const imagenesFondo = {
    'tecnología': '/assets/categories/tecnologia.png',
    'automotriz': '/assets/categories/automotriz.png',
    'moda': '/assets/categories/moda.png',
    'alimentos': '/assets/categories/comidas.png',
    'juguetería': '/assets/categories/juguetes.png',
    'belleza': '/assets/categories/belleza.jpeg',
    'deportes': '/assets/categories/deportes.jpeg',
    'hogar': '/assets/categories/hogar.jpeg',
    'salud': '/assets/categories/salud.jpeg',
    'servicios': '/assets/categories/servicios.jpeg',
  };

  for (const plazoleta of plazoletas) {
    const urlImagen = imagenesFondo[plazoleta.slug];

    if (!urlImagen) {
      console.log(`⚠️  No hay imagen definida para: ${plazoleta.nombre} (${plazoleta.slug})`);
      continue;
    }

    console.log(`📸 Insertando imagen de fondo para ${plazoleta.nombre}...`);

    const imagenData = {
      id_ubicacion: plazoleta.id,
      url_imagen: urlImagen,
      tipo_imagen: 'plazoleta_productos_fondo',
      orden: 3,
      alt_text: `Fondo de productos - ${plazoleta.nombre}`,
      activa: true
    };

    const { data, error } = await supabaseAdmin
      .from('imagen_plazoleta')
      .insert(imagenData)
      .select();

    if (error) {
      console.error(`  ❌ Error al insertar: ${error.message}`);
    } else {
      console.log(`  ✅ Insertada: ${data[0].url_imagen}`);
    }
  }

  console.log('\n✨ Proceso completado!\n');

  // Verificar resultados
  console.log('🔍 Verificando imágenes insertadas...\n');
  const { data: imagenes, error: imagenesError } = await supabaseAdmin
    .from('imagen_plazoleta')
    .select('*, plazoleta!imagen_plazoleta_id_ubicacion_fkey(nombre, slug)')
    .eq('tipo_imagen', 'plazoleta_productos_fondo');

  if (imagenesError) {
    console.error('❌ Error al verificar:', imagenesError);
  } else {
    console.log(`📊 Total de imágenes tipo 'plazoleta_productos_fondo': ${imagenes.length}`);
    imagenes.forEach(img => {
      console.log(`  - ${img.plazoleta?.nombre}: ${img.url_imagen}`);
    });
  }
}

addProductosFondoImages();
