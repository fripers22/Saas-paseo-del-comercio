#!/usr/bin/env node

/**
 * Auditoría de integración de storage de imágenes
 *
 * Objetivo:
 * - Detectar acoplamientos a storage legacy/S3 en todo el repo
 * - Identificar puntos a migrar a un provider agnóstico (Cloudflare R2)
 * - Entregar resumen por categorías para checklist de migración
 *
 * Uso:
 *   node scripts/storage/audit-storage-integration.js
 *   node scripts/storage/audit-storage-integration.js --json
 */

import fs from 'fs';
import path from 'path';
import process from 'process';

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const outputJson = args.has('--json');
const includeDocs = args.has('--include-docs');

const INCLUDE_EXTENSIONS = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.json', '.md', '.yml', '.yaml', '.env', '.example'
]);

const CODE_EXTENSIONS = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.json', '.yml', '.yaml', '.env', '.example'
]);

const IGNORE_DIRS = new Set([
  '.git',
  '.next',
  'node_modules',
  'dist',
  'build',
  'coverage'
]);

const PATTERNS = [
  {
    id: 'hardcoded-legacy-domain',
    category: 'Dominios hardcodeados',
    regex: /legacy-storage-domain-placeholder\.invalid/i,
    severity: 'high'
  },
  {
    id: 'legacy-storage-service-import',
    category: 'Servicio legacy storage_images',
    regex: /backend\/storage_images\/service|from\s+['\"].*storage_images\/service/i,
    severity: 'high'
  },
  {
    id: 'legacy-storage-folder-import',
    category: 'Módulos acoplados a storage_images/',
    regex: /backend\/storage_images\//i,
    severity: 'high'
  },
  {
    id: 'legacy-named-functions',
    category: 'Funciones con nombre legacy',
    regex: /uploadImageToLegacy|isLegacyUrl|legacy/i,
    severity: 'medium'
  },
  {
    id: 'direct-s3-client-usage',
    category: 'Uso directo S3Client/DeleteObjectCommand',
    regex: /S3Client|DeleteObjectCommand|PutObjectCommand|GetObjectCommand|ListObjectsV2Command/i,
    severity: 'high'
  },
  {
    id: 's3-env-vars',
    category: 'Variables de entorno S3/legacy',
    regex: /AWS_S3_BUCKET_NAME|S3_ENDPOINT_URL|S3_BASE_URL|CONTABO_TENANT_ID|AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY/i,
    severity: 'medium'
  },
  {
    id: 'proxy-url-usage',
    category: 'Uso del proxy de imágenes',
    regex: /\/api\/images\/proxy\?url=|\/api\/images\/proxy/i,
    severity: 'info'
  },
  {
    id: 'storage-provider-config',
    category: 'Capa provider-aware',
    regex: /STORAGE_PROVIDER|cloudflare-r2|ImageStorageService|lib\/storage\//i,
    severity: 'info'
  },
  {
    id: 'variant-generation-flow',
    category: 'Flujo de variantes (thumb/medium/large)',
    regex: /uploadImageWithVariants|generateVariants|url_thumb|url_medium|url_large|thumb|medium|large/i,
    severity: 'high'
  },
  {
    id: 'image-cache-invalidation',
    category: 'Cache de imágenes e invalidación',
    regex: /invalidateImages|contaboImageCache|invalidateStoreCache|invalidateStoreProductsCache|clearImageCache|cache/i,
    severity: 'high'
  },
  {
    id: 'upload-endpoints-and-forms',
    category: 'Endpoints/forms de carga de imágenes',
    regex: /\/api\/imagenes\/upload|\/api\/upload\/producto-imagen|FormData\(|fileBuffer|multipart\/form-data|formidable/i,
    severity: 'high'
  },
  {
    id: 'signed-proxy-access',
    category: 'Acceso vía signed/proxy',
    regex: /\/api\/images\/signed|\/api\/images\/proxy|getSignedUrl|signedUrl/i,
    severity: 'medium'
  },
  {
    id: 'legacy-url-validation-logic',
    category: 'Validación/acoplamiento de URLs legacy',
    regex: /isLegacyUrl|LEGACY_STORAGE_HOST|LEGACY_STORAGE_ENDPOINT|url_imagen/i,
    severity: 'high'
  },
  {
    id: 'migration-and-fallback-signals',
    category: 'Señales de migración/fallback',
    regex: /fallback|TODO|migraci[oó]n|migrate|cloudflare\s*r2|r2/i,
    severity: 'medium'
  }
];

function shouldIncludeFile(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  if (includeDocs) {
    return INCLUDE_EXTENSIONS.has(ext);
  }
  return CODE_EXTENSIONS.has(ext);
}

function walk(dirPath, files = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const absPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      walk(absPath, files);
      continue;
    }

    if (!entry.isFile()) continue;
    if (!shouldIncludeFile(entry.name)) continue;

    files.push(absPath);
  }

  return files;
}

function toRelative(filePath) {
  return path.relative(ROOT, filePath).replace(/\\/g, '/');
}

function scanFile(filePath) {
  let content = '';
  try {
    content = fs.readFileSync(filePath, 'utf8');
  } catch {
    return [];
  }

  const lines = content.split(/\r?\n/);
  const hits = [];

  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];

    for (const pattern of PATTERNS) {
      if (pattern.regex.test(line)) {
        hits.push({
          file: toRelative(filePath),
          line: idx + 1,
          category: pattern.category,
          severity: pattern.severity,
          patternId: pattern.id,
          snippet: line.trim().slice(0, 220)
        });
      }
    }
  }

  return hits;
}

function groupByCategory(hits) {
  const grouped = new Map();

  for (const hit of hits) {
    if (!grouped.has(hit.category)) grouped.set(hit.category, []);
    grouped.get(hit.category).push(hit);
  }

  return grouped;
}

function scoreRisk(hits) {
  const weights = { info: 1, medium: 3, high: 5 };
  const total = hits.reduce((acc, h) => acc + (weights[h.severity] || 0), 0);
  if (total >= 250) return 'ALTO';
  if (total >= 100) return 'MEDIO';
  return 'BAJO';
}

function uniqueFiles(hits) {
  return new Set(hits.map(h => h.file)).size;
}

function printReport(hits) {
  const grouped = groupByCategory(hits);
  const risk = scoreRisk(hits);

  console.log('\n========================================');
  console.log(' AUDITORÍA STORAGE INTEGRATION (LEGACY/R2)');
  console.log('========================================\n');

  console.log(`Modo: ${includeDocs ? 'COMPLETO (incluye docs)' : 'CODE-ONLY (sin docs)'}`);

  console.log(`Archivos con hallazgos: ${uniqueFiles(hits)}`);
  console.log(`Hallazgos totales: ${hits.length}`);
  console.log(`Riesgo de migración estimado: ${risk}\n`);

  const coverageChecks = [
    {
      label: 'Cobertura variantes (thumb/medium/large)',
      ok: hits.some(h => h.patternId === 'variant-generation-flow')
    },
    {
      label: 'Cobertura cache e invalidación',
      ok: hits.some(h => h.patternId === 'image-cache-invalidation')
    },
    {
      label: 'Cobertura endpoints/forms de upload',
      ok: hits.some(h => h.patternId === 'upload-endpoints-and-forms')
    },
    {
      label: 'Cobertura signed/proxy',
      ok: hits.some(h => h.patternId === 'signed-proxy-access')
    },
    {
      label: 'Cobertura acoplamientos URL legacy',
      ok: hits.some(h => h.patternId === 'legacy-url-validation-logic')
    }
  ];

  console.log('Cobertura funcional crítica detectada:');
  for (const check of coverageChecks) {
    console.log(`  ${check.ok ? '✅' : '❌'} ${check.label}`);
  }
  console.log('');

  const ordered = Array.from(grouped.entries())
    .sort((a, b) => b[1].length - a[1].length);

  for (const [category, items] of ordered) {
    console.log(`- ${category}: ${items.length}`);

    const perFile = new Map();
    for (const item of items) {
      if (!perFile.has(item.file)) perFile.set(item.file, []);
      perFile.get(item.file).push(item);
    }

    const topFiles = Array.from(perFile.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 8);

    for (const [file, fileHits] of topFiles) {
      const sample = fileHits[0];
      console.log(`  • ${file} (${fileHits.length}) [L${sample.line}] ${sample.snippet}`);
    }
  }

  const critical = hits
    .filter(h => h.severity === 'high')
    .sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)
    .slice(0, 30);

  if (critical.length) {
    console.log('\nPuntos críticos (top 30):');
    for (const c of critical) {
      console.log(`  ! ${c.file}:${c.line} -> ${c.snippet}`);
    }
  }

  console.log('\nChecklist sugerido para migración:');
  console.log('  1) Reemplazar imports backend/storage_images/* por capa lib/storage/*');
  console.log('  2) Eliminar validaciones hardcodeadas de dominio legacy');
  console.log('  3) Centralizar operaciones S3 directas en adaptadores');
  console.log('  4) Mantener /api/images/proxy como capa de compatibilidad');
  console.log('  5) Validar URLs en BD y scripts de migración antes del cutover');
  console.log('  6) Verificar que uploadImageWithVariants persista url_thumb/url_medium/url_large');
  console.log('  7) Confirmar invalidación cache (tienda, productos, imágenes) tras cambios/eliminaciones');
  console.log('  8) Asegurar fallback funcional (upload simple) ante fallas de procesamiento\n');
}

function main() {
  const files = walk(ROOT);
  const allHits = files.flatMap(scanFile);

  if (outputJson) {
    const payload = {
      generatedAt: new Date().toISOString(),
      root: ROOT,
      mode: includeDocs ? 'full' : 'code-only',
      totalFilesScanned: files.length,
      filesWithFindings: uniqueFiles(allHits),
      totalFindings: allHits.length,
      migrationRisk: scoreRisk(allHits),
      findings: allHits
    };
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  printReport(allHits);
}

main();
