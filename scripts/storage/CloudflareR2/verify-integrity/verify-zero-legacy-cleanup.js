#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

const args = process.argv.slice(2).reduce((acc, arg) => {
  const [k, v] = arg.split('=');
  acc[k.replace(/^--/, '')] = v === undefined ? true : v;
  return acc;
}, {});

const strict = args.strict === true || args.strict === 'true';

const IGNORE_DIRS = new Set([
  '.git', 'node_modules', '.next', 'dist', 'build', 'coverage', 'out', '.vite'
]);

const SCAN_PATTERNS = [
  /\bcontabo\b/i,
  /contabostorage\.com/i,
  /\bcontabo_images\b/i,
  /scripts\/storage\/contabo\//i,
  /backend\/contabo_images\//i,
];

const DELETE_PATH_RULES = [
  /^scripts\/storage\/contabo\//,
  /^scripts\/storage\/shared\/contabo-client\.js$/,
  /^backend\/contabo_images\//,
];

function walk(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(projectRoot, full).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      walk(full, files);
      continue;
    }

    files.push(rel);
  }
  return files;
}

function isTextFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return [
    '.js', '.jsx', '.ts', '.tsx', '.json', '.env', '.md', '.txt', '.yml', '.yaml', '.cjs', '.mjs'
  ].includes(ext) || path.basename(filePath).startsWith('.env');
}

function getScope(filePath) {
  if (/\.env/.test(filePath)) return 'env';
  if (/\.md$/.test(filePath)) return 'docs';
  if (/^(scripts|backend\/scripts)\//.test(filePath)) return 'scripts';

  const ext = path.extname(filePath).toLowerCase();
  const isCode = ['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'].includes(ext);

  if (isCode && /^(pages|src|lib|components)\//.test(filePath)) return 'runtime';
  if (isCode && /^backend\//.test(filePath) && !/^backend\/scripts\//.test(filePath)) return 'runtime';

  return 'other';
}

function matchLine(line) {
  return SCAN_PATTERNS.some((pattern) => pattern.test(line));
}

function shouldDeleteFile(filePath) {
  return DELETE_PATH_RULES.some((rule) => rule.test(filePath));
}

function summarize(matches) {
  const byScope = {
    runtime: [], scripts: [], env: [], docs: [], other: []
  };

  for (const item of matches) {
    byScope[item.scope].push(item);
  }

  return byScope;
}

function printMatches(title, items) {
  console.log(`\n${title}: ${items.length}`);
  for (const item of items.slice(0, 200)) {
    const lines = item.hits.slice(0, 6).map((h) => `L${h.line}: ${h.text}`).join(' | ');
    console.log(`- ${item.file}${item.deleteCandidate ? ' [DELETE]' : ''}`);
    console.log(`  ${lines}`);
  }
  if (items.length > 200) {
    console.log(`... +${items.length - 200} archivos`);
  }
}

function main() {
  const allFiles = walk(projectRoot);
  const textFiles = allFiles.filter(isTextFile);

  const matches = [];

  for (const rel of textFiles) {
    if (rel === 'scripts/storage/CloudflareR2/verify-zero-legacy-cleanup.js') {
      continue;
    }

    const abs = path.join(projectRoot, rel);
    let content = '';

    try {
      content = fs.readFileSync(abs, 'utf8');
    } catch {
      continue;
    }

    const lines = content.split(/\r?\n/);
    const hits = [];

    for (let i = 0; i < lines.length; i += 1) {
      if (matchLine(lines[i])) {
        hits.push({ line: i + 1, text: lines[i].trim().slice(0, 180) });
      }
    }

    if (hits.length > 0) {
      matches.push({
        file: rel,
        scope: getScope(rel),
        deleteCandidate: shouldDeleteFile(rel),
        hits,
      });
    }
  }

  const grouped = summarize(matches);
  const deleteCandidates = matches.filter((m) => m.deleteCandidate);
  const runtimeResidues = grouped.runtime.filter((m) => !m.deleteCandidate);

  console.log('========================================');
  console.log('VERIFICADOR CERO LEGACY - REPORTE EXACTO');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Archivos escaneados: ${textFiles.length}`);
  console.log(`Archivos con residuos: ${matches.length}`);

  printMatches('1) RESIDUOS RUNTIME (deben limpiarse)', runtimeResidues);
  printMatches('2) CANDIDATOS A ELIMINAR COMPLETO', deleteCandidates);
  printMatches('3) RESIDUOS EN SCRIPTS/HERRAMIENTAS', grouped.scripts.filter((m) => !m.deleteCandidate));
  printMatches('4) RESIDUOS EN ENV', grouped.env);
  printMatches('5) RESIDUOS EN DOCS/OTROS', [...grouped.docs, ...grouped.other]);

  console.log('\n========================================');
  console.log('RESUMEN DE ACCIÓN RECOMENDADA');
  console.log('========================================');
  console.log(`Eliminar archivos completos: ${deleteCandidates.length}`);
  console.log(`Limpiar runtime (edición obligatoria): ${runtimeResidues.length}`);
  console.log(`Limpiar scripts/env/docs: ${grouped.scripts.length + grouped.env.length + grouped.docs.length + grouped.other.length}`);

  const hasBlocking = runtimeResidues.length > 0;

  if (strict && hasBlocking) {
    console.error('\n❌ MODO ESTRICTO: aún hay residuos runtime legacy');
    process.exit(1);
  }

  if (hasBlocking) {
    console.warn('\n⚠️ Aún hay residuos runtime; revisar sección 1');
  } else {
    console.log('\n✅ No se detectan residuos runtime legacy');
  }
}

main();
