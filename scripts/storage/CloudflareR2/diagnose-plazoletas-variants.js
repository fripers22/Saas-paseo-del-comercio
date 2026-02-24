#!/usr/bin/env node

/**
 * Diagnóstico específico de variantes NULL en plazoletas
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

const { supabaseAdmin } = await import(
  pathToFileURL(path.join(projectRoot, 'backend/supabase/config/supabase.client.config.js')).href
);

console.log('========================================');
console.log('DIAGNOSTICO: VARIANTES NULL EN PLAZOLETAS');
console.log('========================================\n');

// 1. Ver estado actual de imágenes en BD
console.log('▶ Estado actual de imagen_plazoleta:\n');

const { data: imagenes, error } = await supabaseAdmin
  .from('imagen_plazoleta')
  .select('id, id_ubicacion, tipo_imagen, url_imagen, url_thumb, url_medium, url_large, variantes')
  .order('id', { ascending: false })
  .limit(20);

if (error) {
  console.error('❌ Error consultando BD:', error.message);
  process.exit(1);
}

console.log(`Total imágenes (últimas 20): ${imagenes.length}\n`);

let conVariantes = 0;
let sinVariantes = 0;
let variantesNull = 0;

for (const img of imagenes) {
  const hasThumb = !!img.url_thumb;
  const hasMedium = !!img.url_medium;
  const hasLarge = !!img.url_large;
  const hasVariantesJSON = !!img.variantes;

  if (hasThumb || hasMedium || hasLarge || hasVariantesJSON) {
    conVariantes++;
  } else {
    sinVariantes++;
  }

  if (img.url_thumb === null && img.url_medium === null && img.url_large === null) {
    variantesNull++;
    console.log(`❌ ID ${img.id} (${img.tipo_imagen}): TODAS las variantes NULL`);
    console.log(`   Plazoleta: ${img.id_ubicacion}`);
    console.log(`   URL principal: ${img.url_imagen?.substring(0, 80)}...`);
    console.log('');
  }
}

console.log('\n========================================');
console.log('RESUMEN');
console.log('========================================');
console.log(`Con variantes: ${conVariantes}`);
console.log(`Sin variantes (NULL): ${sinVariantes}`);
console.log(`TODAS variantes NULL: ${variantesNull}`);

if (variantesNull > 0) {
  console.log('\n⚠️ PROBLEMA DETECTADO:');
  console.log(`${variantesNull} imágenes tienen url_thumb, url_medium, url_large en NULL`);
  console.log('\nPosibles causas:');
  console.log('1. El endpoint /api/imagenes/upload NO está generando variantes');
  console.log('2. El frontend NO está enviando los datos de variantes');
  console.log('3. El backend de plazoletas NO está guardando las variantes recibidas');
  console.log('\nPróximos pasos:');
  console.log('• Verificar respuesta de /api/imagenes/upload con curl o Postman');
  console.log('• Revisar logs del backend cuando se crean/actualizan plazoletas');
  console.log('• Verificar que uploadImageWithVariants esté funcionando correctamente');
}

if (sinVariantes === 0) {
  console.log('\n✅ No hay problema: todas las imágenes tienen variantes');
}
