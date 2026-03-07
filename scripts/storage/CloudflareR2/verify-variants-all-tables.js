#!/usr/bin/env node

/**
 * Verificar estado de variantes en TODAS las tablas de imágenes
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
console.log('ESTADO DE VARIANTES POR TABLA');
console.log('========================================\n');

const tables = [
  'imagen_plazoleta',
  'imagen_tienda',
  'imagen_productos',
  'imagen_organizacion',
  'imagen_categoria'
];

for (const table of tables) {
  console.log(`\n▶ ${table.toUpperCase()}`);
  console.log('─'.repeat(50));
  
  try {
    const { data: imagenes, error } = await supabaseAdmin
      .from(table)
      .select('id, url_imagen, url_thumb, url_medium, url_large')
      .limit(100);

    if (error) {
      console.error(`  ❌ Error: ${error.message}`);
      continue;
    }

    if (!imagenes || imagenes.length === 0) {
      console.log('  ℹ️  Sin registros');
      continue;
    }

    let total = imagenes.length;
    let conVariantes = 0;
    let sinVariantes = 0;
    let todasNull = 0;

    for (const img of imagenes) {
      const hasThumb = !!img.url_thumb;
      const hasMedium = !!img.url_medium;
      const hasLarge = !!img.url_large;

      if (hasThumb && hasMedium && hasLarge) {
        conVariantes++;
      } else if (!hasThumb && !hasMedium && !hasLarge) {
        todasNull++;
      } else {
        sinVariantes++;
      }
    }

    const percent = total > 0 ? ((conVariantes / total) * 100).toFixed(1) : '0.0';

    console.log(`  Total registros: ${total}`);
    console.log(`  Con todas las variantes: ${conVariantes} (${percent}%)`);
    console.log(`  Con algunas variantes: ${sinVariantes}`);
    console.log(`  Sin ninguna variante: ${todasNull}`);

    if (todasNull > 0) {
      console.log(`  ⚠️  ${todasNull} imágenes necesitan regeneración`);
    } else {
      console.log(`  ✅ Todas las imágenes tienen variantes`);
    }

  } catch (error) {
    console.error(`  ❌ Error consultando: ${error.message}`);
  }
}

console.log('\n========================================');
console.log('RESUMEN');
console.log('========================================');
console.log('Si solo imagen_plazoleta tiene problemas,');
console.log('entonces las imágenes fueron subidas con un');
console.log('flujo diferente o en un momento diferente.');
console.log('');
