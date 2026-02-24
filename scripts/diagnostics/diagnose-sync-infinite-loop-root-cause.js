#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

const root = process.cwd();
const outputPath = path.join(root, 'output-consola.md');
const statsPath = path.join(root, 'src/features/dashboard/view/components/StatsSectionNew.jsx');
const syncApiPath = path.join(root, 'pages/api/usuarios/sync.js');

function safeRead(filePath) {
  if (!fs.existsSync(filePath)) return '';
  return fs.readFileSync(filePath, 'utf8');
}

const output = safeRead(outputPath);
const statsCode = safeRead(statsPath);
const syncApiCode = safeRead(syncApiPath);

const lines = output.split(/\r?\n/);
const syncGetLines = lines.filter((line) => line.includes('GET /api/usuarios/sync'));
const unauthLines = lines.filter((line) => line.includes('Sin sesión de Clerk en request'));
const delegatedLines = lines.filter((line) => line.includes('Delegando a handleGetUser'));
const clockSkewLines = lines.filter((line) => line.includes('Clock skew detected'));
const iatFutureLines = lines.filter((line) => line.includes('token-iat-in-the-future'));
const clerkRedirectLoopLines = lines.filter((line) => line.includes('infinite redirect loop'));

const hasVerifierStrictAuthenticated = statsCode.includes('data?.authenticated === true');
const hasVerifierSuccessFallback = statsCode.includes("data?.success === true");
const syncReturnsAuthenticatedTrue = syncApiCode.includes('authenticated: true');

const looksLikeLoop = syncGetLines.length >= 10;
const likelyContractMismatch = hasVerifierStrictAuthenticated && !hasVerifierSuccessFallback;

console.log('='.repeat(70));
console.log('DIAGNÓSTICO: BUCLE /api/usuarios/sync');
console.log('='.repeat(70));
console.log(`GET /api/usuarios/sync detectados en output: ${syncGetLines.length}`);
console.log(`Logs "Sin sesión de Clerk": ${unauthLines.length}`);
console.log(`Logs "Delegando a handleGetUser": ${delegatedLines.length}`);
console.log(`Logs Clerk "Clock skew": ${clockSkewLines.length}`);
console.log(`Logs Clerk "iat en el futuro": ${iatFutureLines.length}`);
console.log(`Logs Clerk "infinite redirect loop": ${clerkRedirectLoopLines.length}`);
console.log('');
console.log('Chequeo de contrato (frontend/backend):');
console.log(`- Verificador usa authenticated===true: ${hasVerifierStrictAuthenticated ? 'SÍ' : 'NO'}`);
console.log(`- Verificador acepta success===true: ${hasVerifierSuccessFallback ? 'SÍ' : 'NO'}`);
console.log(`- API sync devuelve authenticated=true en éxito: ${syncReturnsAuthenticatedTrue ? 'SÍ' : 'NO'}`);
console.log('');

if (looksLikeLoop) {
  console.log('⚠️ Patrón de bucle detectado en output (muchos GET consecutivos a /api/usuarios/sync).');
} else {
  console.log('✅ No se detecta patrón fuerte de bucle por volumen en output.');
}

if (clockSkewLines.length > 0 || iatFutureLines.length > 0) {
  console.log('❌ Causa ambiental detectada: reloj del sistema desincronizado (JWT con iat en el futuro).');
}

if (clerkRedirectLoopLines.length > 0) {
  console.log('❌ Clerk reporta bucle de refresco de sesión. Revisar claves Clerk y sincronización de hora del sistema.');
}

if (likelyContractMismatch) {
  console.log('❌ Causa raíz probable: desajuste de contrato entre verificador y respuesta de /api/usuarios/sync.');
  process.exitCode = 1;
} else {
  console.log('✅ No se detecta desajuste directo de contrato en el código actual.');
}

if (!syncReturnsAuthenticatedTrue) {
  console.log('⚠️ Recomendación: incluir authenticated:true en respuestas exitosas de /api/usuarios/sync.');
}

console.log('='.repeat(70));
