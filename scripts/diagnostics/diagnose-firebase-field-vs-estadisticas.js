#!/usr/bin/env node

/**
 * Diagnóstico: impacto de firebase_user_id sobre error 401 en estadísticas
 *
 * Objetivo:
 * - Confirmar si endpoints/servicios de estadísticas usan firebase_user_id
 * - Confirmar que usan Clerk (getAuth + clerk_user_id)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../');

const filesToInspect = [
  'pages/api/estadisticas/historico.js',
  'pages/api/estadisticas/kpis.js',
  'pages/api/estadisticas/productos/top.js',
  'src/shared/data/estadisticas/estadisticasService.js',
  'src/features/dashboard/view/components/StatsSectionNew.jsx',
  'pages/api/usuarios/sync.js',
  'output-consola.md'
];

function read(rel) {
  return fs.readFileSync(path.join(projectRoot, rel), 'utf8');
}

function hasAny(content, patterns) {
  return patterns.some((p) => content.includes(p));
}

function check(name, ok, detail = '') {
  console.log(`${ok ? '✅' : '❌'} ${name}${detail ? ` -> ${detail}` : ''}`);
  return ok;
}

console.log('========================================');
console.log('DIAGNÓSTICO: FIREBASE FIELD VS 401 STATS');
console.log('========================================\n');

let passed = 0;
let total = 0;

const contents = Object.fromEntries(filesToInspect.map((f) => [f, read(f)]));

const statsConcat = [
  contents['pages/api/estadisticas/historico.js'],
  contents['pages/api/estadisticas/kpis.js'],
  contents['pages/api/estadisticas/productos/top.js'],
  contents['src/shared/data/estadisticas/estadisticasService.js'],
  contents['src/features/dashboard/view/components/StatsSectionNew.jsx']
].join('\n');

total++; if (check('No aparece firebase_user_id en flujo de estadísticas', !statsConcat.includes('firebase_user_id'))) passed++;
total++; if (check('Endpoints stats usan getAuth(req)', hasAny(statsConcat, ['getAuth(req)']))) passed++;
total++; if (check('Endpoints stats validan clerk_user_id en tabla usuario', hasAny(statsConcat, [".eq('clerk_user_id', clerkId)"]))) passed++;
total++; if (check('Service de stats llama /api/estadisticas/*', hasAny(statsConcat, ['/api/estadisticas/historico', '/api/estadisticas/kpis', '/api/estadisticas/productos/top']))) passed++;

const consola = contents['output-consola.md'];
total++; if (check('Consola muestra 401 en endpoints de estadísticas', hasAny(consola, ['GET /api/estadisticas/kpis', 'GET /api/estadisticas/historico', ' 401 ' ]))) passed++;
total++; if (check('Consola muestra clerkUserId activo en flujo de tienda', hasAny(consola, ['clerkUserId=user_', 'Usuario encontrado'])) ) passed++;

console.log('\n----------------------------------------');
console.log(`RESULTADO: ${passed}/${total} checks OK`);
console.log('----------------------------------------\n');

if (passed !== total) {
  process.exit(1);
}
