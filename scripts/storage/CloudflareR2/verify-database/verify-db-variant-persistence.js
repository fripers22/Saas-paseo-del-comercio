#!/usr/bin/env node

import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath, pathToFileURL } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

function parseArgs(argv) {
  const output = {};
  for (const token of argv) {
    if (!token.startsWith('--')) continue;
    const [k, v] = token.split('=');
    output[k.replace(/^--/, '')] = v === undefined ? true : v;
  }
  return output;
}

const args = parseArgs(process.argv.slice(2));
const LIMIT = Number.isFinite(Number(args.limit)) ? Number(args.limit) : 300;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Faltan credenciales de Supabase.');
  process.exit(1);
}

const TABLES_WITH_VARIANTS = [
  'imagen_productos',
  'imagen_tienda',
  'imagen_plazoleta',
  'imagen_organizacion',
];

function hasHttpUrl(value) {
  return typeof value === 'string' && value.startsWith('http');
}

async function main() {
  console.log('========================================');
  console.log('VERIFICADOR BD: PERSISTENCIA DE VARIANTES');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Límite por tabla: ${LIMIT}`);

  const ImageStorageModule = await import(pathToFileURL(path.join(projectRoot, 'lib/storage/ImageStorageService.js')).href);
  const ImageStorageService = ImageStorageModule.default;

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let globalRows = 0;
  let globalWithOriginal = 0;
  let globalWithAllVariants = 0;
  let globalInvalidUrls = 0;
  let hardFail = false;

  for (const table of TABLES_WITH_VARIANTS) {
    const { data, error } = await supabase
      .from(table)
      .select('url_imagen,url_thumb,url_medium,url_large')
      .limit(LIMIT);

    if (error) {
      console.error(`❌ ${table}: error consultando BD -> ${error.message}`);
      hardFail = true;
      continue;
    }

    const rows = data || [];
    let withOriginal = 0;
    let withAllVariants = 0;
    let missingVariants = 0;
    let invalidUrls = 0;

    for (const row of rows) {
      const hasOriginal = hasHttpUrl(row.url_imagen);
      const hasThumb = hasHttpUrl(row.url_thumb);
      const hasMedium = hasHttpUrl(row.url_medium);
      const hasLarge = hasHttpUrl(row.url_large);

      if (hasOriginal) withOriginal += 1;

      if (hasOriginal && hasThumb && hasMedium && hasLarge) {
        withAllVariants += 1;
      } else if (hasOriginal) {
        missingVariants += 1;
      }

      const urls = [row.url_imagen, row.url_thumb, row.url_medium, row.url_large].filter(Boolean);
      for (const url of urls) {
        if (!ImageStorageService.isValidUrl(url)) {
          invalidUrls += 1;
        }
      }
    }

    globalRows += rows.length;
    globalWithOriginal += withOriginal;
    globalWithAllVariants += withAllVariants;
    globalInvalidUrls += invalidUrls;

    const ratio = withOriginal > 0 ? ((withAllVariants / withOriginal) * 100).toFixed(1) : '0.0';

    console.log(`\n▶ ${table}`);
    console.log(`- Filas analizadas: ${rows.length}`);
    console.log(`- Con imagen original: ${withOriginal}`);
    console.log(`- Con original + 3 variantes: ${withAllVariants}`);
    console.log(`- Con original pero faltan variantes: ${missingVariants}`);
    console.log(`- Cobertura variantes completas: ${ratio}%`);
    console.log(`- URLs inválidas detectadas: ${invalidUrls}`);
  }

  console.log('\n========================================');
  console.log('RESUMEN GLOBAL');
  console.log('========================================');
  console.log(`Filas analizadas: ${globalRows}`);
  console.log(`Filas con imagen original: ${globalWithOriginal}`);
  console.log(`Filas con original + 3 variantes: ${globalWithAllVariants}`);
  console.log(`URLs inválidas detectadas: ${globalInvalidUrls}`);

  if (globalWithOriginal === 0) {
    console.log('\n⚠️ No se detectaron filas con imagen original en el muestreo.');
    process.exit(1);
  }

  const globalRatio = (globalWithAllVariants / globalWithOriginal) * 100;
  console.log(`Cobertura global variantes completas: ${globalRatio.toFixed(1)}%`);

  if (hardFail || globalInvalidUrls > 0) {
    console.log('\n❌ Hay problemas de integridad/validez en URLs de imágenes.');
    process.exit(1);
  }

  if (globalWithAllVariants === 0) {
    console.log('\n❌ No se encontraron registros con variantes completas.');
    process.exit(1);
  }

  console.log('\n✅ Verificación completada: existen registros con imagen original + 3 variantes y URLs válidas.');
}

main().catch((error) => {
  console.error('❌ Error en verificador:', error.message);
  process.exit(1);
});
