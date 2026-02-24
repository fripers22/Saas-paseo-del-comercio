#!/usr/bin/env node

/**
 * Verifica invalidacion de cache sin modificar la BD.
 *
 * Estrategia:
 * - Lee URLs reales desde Supabase (solo lectura)
 * - Inserta entradas en cache con la cache key canonica
 * - Ejecuta invalidateImages con URLs como lo hacen los endpoints
 * - Comprueba que las entradas fueron removidas
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

const { supabaseAdmin } = await import(
  pathToFileURL(path.join(projectRoot, 'backend/supabase/config/supabase.client.config.js')).href
);
const ImageStorageModule = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/ImageStorageService.js')).href
);
const cacheModule = await import(
  pathToFileURL(path.join(projectRoot, 'backend/cache/imageStorageCache.js')).href
);

const ImageStorageService = ImageStorageModule.default;
const { setCachedImage, invalidateImages, getCache, clearAllCache } = cacheModule;

const FLOWS = [
  {
    name: 'Tienda',
    table: 'imagen_tienda',
    columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'],
    scenarios: ['create', 'update', 'delete'],
  },
  {
    name: 'Productos',
    table: 'imagen_productos',
    columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'],
    scenarios: ['create', 'update', 'delete'],
  },
  {
    name: 'Plazoletas',
    table: 'imagen_plazoleta',
    columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'],
    scenarios: ['create', 'update', 'delete'],
  },
  {
    name: 'Organizaciones',
    table: 'imagen_organizacion',
    columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'],
    scenarios: ['create', 'update', 'delete'],
  },
  {
    name: 'Redes Sociales',
    table: 'redes_sociales',
    columns: ['url_icono'],
    scenarios: ['create', 'update', 'delete'],
  },
  {
    name: 'Contactos',
    table: 'contactos_empresa',
    columns: ['url_icono'],
    scenarios: ['create', 'update', 'delete'],
  },
];

function parseArgs(argv) {
  const output = {};
  for (const token of argv) {
    if (!token.startsWith('--')) continue;
    const [key, value] = token.split('=');
    output[key.replace(/^--/, '')] = value === undefined ? true : value;
  }
  return output;
}

const args = parseArgs(process.argv.slice(2));
const LIMIT_PER_FLOW = Number.isFinite(Number(args.limit)) ? Number(args.limit) : 5;

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

async function fetchUrlsFromTable(table, columns, limit) {
  const select = columns.join(',');
  const urls = [];
  const pageSize = 1000;
  let start = 0;

  while (true) {
    const end = start + pageSize - 1;
    const { data, error } = await supabaseAdmin
      .from(table)
      .select(select)
      .range(start, end);

    if (error) {
      console.warn(`⚠️ ${table}: error consultando -> ${error.message}`);
      return urls;
    }

    if (!data || data.length === 0) break;

    for (const row of data) {
      for (const column of columns) {
        const value = row[column];
        if (isHttpUrl(value)) {
          urls.push(value);
          if (limit > 0 && urls.length >= limit) return urls;
        }
      }
    }

    if (data.length < pageSize) break;
    start += pageSize;
  }

  return urls;
}

function uniqueUrls(values) {
  return Array.from(new Set(values));
}

function getCacheKey(url) {
  if (ImageStorageService?.adapter?.getCacheKey) {
    return ImageStorageService.adapter.getCacheKey(url);
  }
  return url;
}

function seedCache(urls) {
  const seeded = [];
  for (const url of urls) {
    const cacheKey = getCacheKey(url);
    setCachedImage(cacheKey, Buffer.from('cache-test'));
    seeded.push({ url, cacheKey });
  }
  return seeded;
}

function checkRemoved(seeded) {
  let remaining = 0;
  for (const item of seeded) {
    if (getCache().get(item.cacheKey)) {
      remaining += 1;
    }
  }
  return remaining === 0;
}

async function runScenario(flowName, scenarioName, urls) {
  clearAllCache();

  const seeded = seedCache(urls);
  const urlList = seeded.map((item) => item.url);

  invalidateImages(urlList);
  const removed = checkRemoved(seeded);

  if (removed) {
    return { ok: true };
  }

  // Control: probar invalidacion con cacheKey
  clearAllCache();
  const controlSeeded = seedCache(urls);
  const cacheKeys = controlSeeded.map((item) => item.cacheKey);
  invalidateImages(cacheKeys);
  const controlRemoved = checkRemoved(controlSeeded);

  return {
    ok: false,
    controlRemoved,
  };
}

function buildScenarioUrls(urls, scenario) {
  if (urls.length === 0) return [];

  if (scenario === 'update') {
    if (urls.length >= 2) return [urls[0], urls[1]];
    return [urls[0], urls[0]];
  }

  return urls.slice(0, Math.min(urls.length, Math.max(1, LIMIT_PER_FLOW)));
}

async function main() {
  console.log('========================================');
  console.log('VERIFICACION CACHE INVALIDATION (RUNTIME)');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Limite por flujo: ${LIMIT_PER_FLOW}`);
  console.log('Modo: solo lectura (sin cambios en BD)');

  let pass = 0;
  let fail = 0;
  const failures = [];

  for (const flow of FLOWS) {
    const rawUrls = await fetchUrlsFromTable(flow.table, flow.columns, LIMIT_PER_FLOW * 3);
    const urls = uniqueUrls(rawUrls);

    console.log(`\n▶ ${flow.name}`);
    console.log(`URLs encontradas: ${urls.length}`);

    for (const scenario of flow.scenarios) {
      const scenarioUrls = buildScenarioUrls(urls, scenario);

      if (scenarioUrls.length === 0) {
        console.log(`⚠️ ${scenario}: sin URLs para validar`);
        continue;
      }

      const result = await runScenario(flow.name, scenario, scenarioUrls);

      if (result.ok) {
        console.log(`✅ ${scenario}: invalidacion por URL funciona`);
        pass += 1;
      } else {
        const controlMsg = result.controlRemoved ? 'control OK con cacheKey' : 'control FAIL con cacheKey';
        console.error(`❌ ${scenario}: invalidacion por URL NO elimina cache (${controlMsg})`);
        fail += 1;
        failures.push({
          flow: flow.name,
          scenario,
          controlRemoved: result.controlRemoved,
        });
      }
    }
  }

  console.log('\n========================================');
  console.log('RESUMEN');
  console.log('========================================');
  console.log(`OK: ${pass}`);
  console.log(`FAIL: ${fail}`);

  if (failures.length > 0) {
    console.log('\n▶ HALLAZGOS');
    failures.forEach((item) => {
      console.log(`- ${item.flow} / ${item.scenario} -> controlRemoved=${item.controlRemoved}`);
    });
    process.exit(1);
  }

  console.log('\n✅ Invalidacion de cache por URL funciona para todos los flujos probados.');
}

main().catch((error) => {
  console.error('❌ Error en verificacion de invalidacion:', error.message);
  process.exit(1);
});
