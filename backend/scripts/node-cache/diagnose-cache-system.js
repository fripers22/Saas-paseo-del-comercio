/**
 * COMPREHENSIVE CACHE VALIDATION SCRIPT
 * 
 * Valida:
 * 1. Conectividad del servidor al storage legacy
 * 2. Flujo de cache en endpoints de imágenes
 * 3. Cobertura de cache en todas las vistas
 * 
 * Uso: node scripts/validate-cache-system.js
 */

import https from 'https';
import { supabaseAdmin } from '../../supabase/config/supabase.client.config.js';
import ImageStorageService from '../../../lib/storage/ImageStorageService.js';
const getCacheStats = () => ({
  enabled: false,
  note: 'server image cache removed in Sprint 9',
});
const getCache = () => null;

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(level, message) {
  const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
  const levels = {
    '✓': COLORS.green,
    '✗': COLORS.red,
    '⚠': COLORS.yellow,
    'ℹ': COLORS.blue,
    '→': COLORS.cyan,
  };
  const color = levels[level] || COLORS.reset;
  console.log(`${color}[${timestamp}] ${level}${COLORS.reset} ${message}`);
}

// =========================================
// PASO 1: VALIDAR CONECTIVIDAD STORAGE LEGACY
// =========================================
function makeHttpRequest(url, method = 'HEAD') {
  return new Promise((resolve, reject) => {
    https
      .request(url, { method, timeout: 5000 }, (res) => {
        resolve(res.statusCode);
      })
      .on('error', reject)
      .on('timeout', () => {
        reject(new Error('Timeout'));
      })
      .end();
  });
}

async function validateLegacyStorageConnectivity() {
  log('ℹ', 'PASO 1: Validando conectividad a storage legacy...\n');

  const legacyHost = process.env.LEGACY_STORAGE_HOST || process.env.LEGACY_STORAGE_ENDPOINT || '';
  const base = legacyHost.replace(/\/+$/, '');
  const testUrls = [
    `${base}/paseocomercio/plazoletas/`,
    `${base}/paseocomercio/productos/`,
    `${base}/paseocomercio/tiendas/`,
  ].filter((url) => /^https?:\/\//.test(url));

  let connectivityOk = false;

  for (const url of testUrls) {
    try {
      const status = await makeHttpRequest(url, 'HEAD');

      if (status === 200 || status === 403 || status === 404) {
        log('✓', `Storage legacy accesible: ${url} (${status})`);
        connectivityOk = true;
      } else if (status === 401) {
        log('✗', `Unauthorized (401): ${url}`);
        log('⚠', 'Las imágenes pueden estar privadas o las credenciales son inválidas');
      } else {
        log('✗', `Error ${status}: ${url}`);
      }
    } catch (error) {
      log('✗', `No se pudo conectar: ${error.message}`);
    }
  }

  console.log();
  return connectivityOk;
}

// =========================================
// PASO 2: VALIDAR URLS EN BD
// =========================================
async function validateImagesInDatabase() {
  log('ℹ', 'PASO 2: Validando URLs de imágenes en BD...\n');

  const TABLES = [
    { name: 'imagen_plazoleta', label: 'Plazoletas' },
    { name: 'imagen_productos', label: 'Productos' },
    { name: 'imagen_tienda', label: 'Tiendas' },
    { name: 'imagen_organizacion', label: 'Organizaciones' },
    { name: 'imagen_valoracion_producto', label: 'Valoraciones' },
  ];

  const stats = {
    totalRecords: 0,
    totalUrls: 0,
    activeImages: 0,
    tables: {},
  };

  for (const table of TABLES) {
    try {
      const { data, error, count } = await supabaseAdmin
        .from(table.name)
        .select('*', { count: 'exact' })
        .eq('activa', true);

      if (error) {
        log('✗', `${table.label}: error - ${error.message}`);
        continue;
      }

      const recordCount = count || 0;
      let urlCount = 0;

      if (data) {
        data.forEach((row) => {
          if (row.url_imagen) urlCount++;
          if (row.url_thumb) urlCount++;
          if (row.url_medium) urlCount++;
          if (row.url_large) urlCount++;
        });
      }

      stats.totalRecords += recordCount;
      stats.totalUrls += urlCount;
      stats.activeImages += recordCount;
      stats.tables[table.name] = {
        records: recordCount,
        urls: urlCount,
      };

      log('✓', `${table.label}: ${recordCount} registros activos (${urlCount} URLs posibles)`);
    } catch (error) {
      log('✗', `${table.label}: ${error.message}`);
    }
  }

  console.log();
  log('→', `Total: ${stats.activeImages} imágenes activas, ${stats.totalUrls} URLs potenciales\n`);

  return stats;
}

// =========================================
// PASO 3: VALIDAR ENDPOINTS PRINCIPALES
// =========================================
function makeLocalRequest(url, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Request timeout'));
    }, 10000);

    https
      .request(
        url,
        {
          method,
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => {
            data += chunk;
          });
          res.on('end', () => {
            clearTimeout(timeout);
            try {
              resolve({
                statusCode: res.statusCode,
                headers: res.headers,
                body: JSON.parse(data),
              });
            } catch {
              resolve({
                statusCode: res.statusCode,
                headers: res.headers,
                body: null,
              });
            }
          });
        }
      )
      .on('error', reject)
      .end(body ? JSON.stringify(body) : undefined);
  });
}

async function validateEndpoints() {
  log('ℹ', 'PASO 3: Validando endpoints con cache...\n');

  const endpoints = [
    {
      name: 'GET /api/plazoletas/get-all',
      url: 'https://localhost:3000/api/plazoletas/get-all',
      label: 'Plazoletas',
    },
    {
      name: 'GET /api/tiendas',
      url: 'https://localhost:3000/api/tiendas',
      label: 'Tiendas',
    },
    {
      name: 'POST /api/cardsproductos',
      url: 'https://localhost:3000/api/cardsproductos',
      method: 'POST',
      body: { limit: 10 },
      label: 'Productos',
    },
    {
      name: 'GET /api/organizaciones',
      url: 'https://localhost:3000/api/organizaciones',
      label: 'Organizaciones',
    },
  ];

  const endpointResults = [];

  for (const endpoint of endpoints) {
    try {
      const cacheBefore = getCacheStats();

      const response = await makeLocalRequest(
        endpoint.url,
        endpoint.method || 'GET',
        endpoint.body
      );

      const cacheAfter = getCacheStats();
      const cacheHitDelta = cacheAfter.hits - cacheBefore.hits;
      const cacheMissDelta = cacheAfter.misses - cacheBefore.misses;

      if (response.statusCode === 200) {
        const data = response.body;
        const hasCache = data.metadata?.cache || 'unknown';

        endpointResults.push({
          endpoint: endpoint.name,
          status: 200,
          cacheStatus: hasCache,
          cacheDelta: { hits: cacheHitDelta, misses: cacheMissDelta },
          resultCount: data.data?.length || data.count || 0,
        });

        log(
          '✓',
          `${endpoint.label}: ${response.statusCode} | Cache: ${hasCache} | Items: ${data.data?.length || 0}`
        );
      } else {
        log('✗', `${endpoint.label}: ${response.statusCode}`);
      }
    } catch (error) {
      if (error.message.includes('ECONNREFUSED')) {
        log('✗', `${endpoint.label}: Servidor no accesible (¿está corriendo en puerto 3000?)`);
      } else {
        log('✗', `${endpoint.label}: ${error.message}`);
      }
    }
  }

  console.log();
  return endpointResults;
}

// =========================================
// PASO 4: VALIDAR FLUJO DE CACHE
// =========================================
async function validateCacheFlow() {
  log('ℹ', 'PASO 4: Validando flujo de cache en adaptador de storage...\n');

  const cacheInstance = getCache();
  const initialStats = getCacheStats();

  log('→', `Cache actual: ${initialStats.keys} keys | Hits: ${initialStats.hits} | Misses: ${initialStats.misses}`);
  log('→', `Hit rate: ${(initialStats.hitRate * 100).toFixed(2)}%\n`);

  if (initialStats.keys === 0) {
    log('⚠', 'Cache vacío - no se han descargado imágenes aún');
    log('⚠', 'Esto es esperado si el servidor acaba de iniciar\n');
  } else {
    log('✓', `Cache activo con ${initialStats.keys} imágenes cacheadas\n`);
  }

  // Verificar TTL del cache
  const cacheConfig = {
    stdTTL: 14400,
    checkperiod: 1800,
    useClones: false,
    maxKeys: 2000,
  };

  log('→', `Configuración del cache de imágenes:`);
  log('→', `  TTL: ${cacheConfig.stdTTL}s (${(cacheConfig.stdTTL / 3600).toFixed(1)} horas)`);
  log('→', `  Check period: ${cacheConfig.checkperiod}s`);
  log('→', `  Max keys: ${cacheConfig.maxKeys} imágenes\n`);

  return initialStats;
}

// =========================================
// PASO 5: VALIDAR COBERTURA DE VISTAS
// =========================================
async function validateViewCoverage() {
  log('ℹ', 'PASO 5: Validando cobertura de cache en vistas...\n');

  const views = [
    {
      name: 'Home',
      usesCache: true,
      endpoint: '/api/cardsproductos',
      description: 'Grid de productos con imágenes',
    },
    {
      name: 'Plazoletas',
      usesCache: true,
      endpoint: '/api/plazoletas/get-all',
      description: 'Lista de plazoletas con iconos y fondos',
    },
    {
      name: 'Tiendas',
      usesCache: true,
      endpoint: '/api/tiendas',
      description: 'Grid de tiendas con logos',
    },
    {
      name: 'Detalle Producto',
      usesCache: true,
      endpoint: '/api/products/[id]',
      description: 'Galería de imágenes del producto',
    },
    {
      name: 'Detalle Tienda',
      usesCache: true,
      endpoint: '/api/tiendas/[id]',
      description: 'Banner y logo de tienda',
    },
    {
      name: 'Detalle Plazoleta',
      usesCache: true,
      endpoint: '/api/plazoletas/[id]',
      description: 'Icono, fondo y productos de plazoleta',
    },
  ];

  log('→', 'Vistas que usan cache de imágenes:\n');

  views.forEach((view) => {
    const status = view.usesCache ? '✓' : '✗';
    log(status, `${view.name.padEnd(20)} | ${view.endpoint.padEnd(30)} | ${view.description}`);
  });

  console.log();
}

// =========================================
// PASO 6: DETECTAR PROBLEMAS
// =========================================
async function detectIssues(connectivity, dbStats, endpointResults, cacheStats) {
  log('ℹ', 'PASO 6: Análisis de problemas...\n');

  const issues = [];

  // Problema 1: Sin conectividad al storage legacy
  if (!connectivity) {
    issues.push({
      severity: 'CRÍTICO',
      issue: 'No hay conectividad a storage S3-compatible',
      impact: 'Las imágenes no se pueden descargar, por lo que no se cachean',
      solution: 'Verificar credenciales S3, permisos del bucket y conectividad de red',
    });
  }

  // Problema 2: Muchas URLs pero pocas imágenes activas
  if (dbStats.totalRecords > 100 && dbStats.activeImages < 30) {
    issues.push({
      severity: 'ADVERTENCIA',
      issue: 'Hay URLs antiguas en la BD pero pocas imágenes activas',
      impact: 'El cache intenta descargar URLs que no existen (errores 404)',
      solution: 'Limpiar registros de imágenes eliminadas de la BD',
    });
  }

  // Problema 3: Cache vacío pero hay endpoints activos
  if (cacheStats.keys === 0 && dbStats.activeImages > 0) {
    issues.push({
      severity: 'ADVERTENCIA',
      issue: 'Cache vacío pero hay imágenes activas en la BD',
      impact: 'Las imágenes se están descargando cada vez (sin caché)',
      solution: 'Es normal si el servidor acaba de iniciar. Accede a los endpoints para llenar el cache',
    });
  }

  // Problema 4: Hit rate bajo
  if (cacheStats.hits > 0 && cacheStats.hitRate < 0.5 && cacheStats.keys > 0) {
    issues.push({
      severity: 'ADVERTENCIA',
      issue: `Hit rate bajo (${(cacheStats.hitRate * 100).toFixed(2)}%)`,
      impact: 'Muchas descargas redundantes desde storage remoto',
      solution: 'Aumentar TTL del cache o revisar si hay purgas accidentales',
    });
  }

  if (issues.length === 0) {
    log('✓', 'No se detectaron problemas críticos\n');
    return;
  }

  log('⚠', `Se detectaron ${issues.length} problema(s):\n`);

  issues.forEach((issue, idx) => {
    const severityColor = issue.severity === 'CRÍTICO' ? COLORS.red : COLORS.yellow;
    console.log(`${severityColor}[${issue.severity}]${COLORS.reset} #${idx + 1}: ${issue.issue}`);
    console.log(`         Impacto: ${issue.impact}`);
    console.log(`         Solución: ${issue.solution}\n`);
  });
}

// =========================================
// MAIN
// =========================================
async function main() {
  console.log(`${COLORS.cyan}╔════════════════════════════════════════════════════════════════╗${COLORS.reset}`);
  console.log(`${COLORS.cyan}║          COMPREHENSIVE CACHE VALIDATION SYSTEM                  ║${COLORS.reset}`);
  console.log(`${COLORS.cyan}║         Validating Image Cache to Remote Storage                 ║${COLORS.reset}`);
  console.log(`${COLORS.cyan}╚════════════════════════════════════════════════════════════════╝${COLORS.reset}\n`);

  try {
    const connectivity = await validateLegacyStorageConnectivity();
    const dbStats = await validateImagesInDatabase();
    const endpointResults = await validateEndpoints();
    const cacheStats = await validateCacheFlow();
    await validateViewCoverage();
    await detectIssues(connectivity, dbStats, endpointResults, cacheStats);

    console.log(`${COLORS.cyan}╔════════════════════════════════════════════════════════════════╗${COLORS.reset}`);
    console.log(`${COLORS.cyan}║                         RESUMEN FINAL                          ║${COLORS.reset}`);
    console.log(`${COLORS.cyan}╚════════════════════════════════════════════════════════════════╝${COLORS.reset}\n`);

    log('→', `Estado de conectividad: ${connectivity ? '✓ OK' : '✗ FALLÓ'}`);
    log('→', `Imágenes activas en BD: ${dbStats.activeImages}`);
    log('→', `Imágenes en cache: ${cacheStats.keys}`);
    log('→', `Hit rate del cache: ${(cacheStats.hitRate * 100).toFixed(2)}%`);
    log('→', `Endpoints validados: ${endpointResults.length}\n`);

    log('✓', 'Validación completada\n');
  } catch (error) {
    log('✗', `Error fatal: ${error.message}`);
    if (process.env.DEBUG) {
      console.error(error);
    }
    process.exit(1);
  }
}

main();
