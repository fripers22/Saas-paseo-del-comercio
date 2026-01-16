/**
 * Script para verificar la estructura de imagen_plazoleta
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

async function checkImagenPlazoletaStructure() {
  console.log('🔍 Verificando estructura de imagen_plazoleta...\n');

  // Ver datos existentes
  const { data: imagenes, error } = await supabaseAdmin
    .from('imagen_plazoleta')
    .select('*');

  if (error) {
    console.error('❌ Error:', error);
    return;
  }

  console.log('📊 Registros existentes:', imagenes?.length || 0);
  
  if (imagenes && imagenes.length > 0) {
    console.log('\n📸 Muestra de datos:');
    imagenes.slice(0, 3).forEach(img => {
      console.log(`  - ID: ${img.id}`);
      console.log(`    Plazoleta: ${img.id_ubicacion}`);
      console.log(`    URL: ${img.url_imagen}`);
      console.log(`    Tipo: ${img.tipo_imagen}`);
      console.log(`    Alt: ${img.alt_text}`);
      console.log(`    Activa: ${img.activa}`);
      console.log(`    Orden: ${img.orden}`);
      console.log('');
    });
  }

  // Ver tipos de imagen disponibles
  const tipos = [...new Set(imagenes?.map(img => img.tipo_imagen))];
  console.log('🏷️  Tipos de imagen en uso:', tipos);

  // Ver plazoletas con imágenes
  const { data: plazoletas, error: plazoletasError } = await supabaseAdmin
    .from('plazoleta')
    .select('id, nombre, slug');

  if (!plazoletasError && plazoletas) {
    console.log('\n📍 Plazoletas:');
    plazoletas.forEach(p => {
      const imgs = imagenes?.filter(img => img.id_ubicacion === p.id) || [];
      console.log(`  - ${p.nombre} (${p.slug}): ${imgs.length} imágenes`);
      imgs.forEach(img => {
        console.log(`      └─ ${img.tipo_imagen}: ${img.url_imagen}`);
      });
    });
  }
}

checkImagenPlazoletaStructure();
