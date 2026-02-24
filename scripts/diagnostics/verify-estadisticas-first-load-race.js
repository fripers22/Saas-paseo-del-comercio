#!/usr/bin/env node

/**
 * Verifica resiliencia de getEstadisticasPorRango ante race de autenticación:
 * - Caso A: 401 en primer intento, 200 en segundo
 * - Caso B: 401 permanente
 */

import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../');

const mod = await import(
  pathToFileURL(path.join(projectRoot, 'src/shared/data/estadisticas/estadisticasService.js')).href
);

const { getEstadisticasPorRango } = mod;

function logCheck(ok, label, detail = '') {
  console.log(`${ok ? '✅' : '❌'} ${label}${detail ? ` -> ${detail}` : ''}`);
  return ok;
}

console.log('========================================');
console.log('TEST: ESTADÍSTICAS RACE 401 PRIMER ACCESO');
console.log('========================================\n');

let passed = 0;
let total = 0;

const originalFetch = global.fetch;

try {
  // Caso A: primer request 401, segundo 200
  let callCountA = 0;
  global.fetch = async () => {
    callCountA += 1;

    if (callCountA === 1) {
      return {
        ok: false,
        status: 401,
        async json() { return { error: 'No autenticado' }; },
      };
    }

    return {
      ok: true,
      status: 200,
      async json() {
        return {
          success: true,
          data: [{ fecha: '2026-02-23', visualizaciones: 10, clicks_whatsapp: 2, compartidos: 1 }],
        };
      },
    };
  };

  const dataA = await getEstadisticasPorRango(1, { inicio: '2026-02-16', fin: '2026-02-23' });

  total++; if (logCheck(callCountA === 2, 'Reintenta una vez cuando recibe 401', `calls=${callCountA}`)) passed++;
  total++; if (logCheck(Array.isArray(dataA) && dataA.length === 1, 'Devuelve datos tras reintento exitoso')) passed++;

  // Caso B: 401 permanente, debe retornar [] y no lanzar excepción
  let callCountB = 0;
  global.fetch = async () => {
    callCountB += 1;
    return {
      ok: false,
      status: 401,
      async json() { return { error: 'No autenticado' }; },
    };
  };

  let threw = false;
  let dataB = null;
  try {
    dataB = await getEstadisticasPorRango(1, { inicio: '2026-02-16', fin: '2026-02-23' });
  } catch {
    threw = true;
  }

  total++; if (logCheck(callCountB === 2, 'Ante 401 permanente también respeta max reintento', `calls=${callCountB}`)) passed++;
  total++; if (logCheck(!threw, 'No lanza excepción en 401 permanente')) passed++;
  total++; if (logCheck(Array.isArray(dataB) && dataB.length === 0, 'Retorna [] en 401 permanente')) passed++;
} finally {
  global.fetch = originalFetch;
}

console.log('\n----------------------------------------');
console.log(`RESULTADO: ${passed}/${total} checks OK`);
console.log('----------------------------------------\n');

if (passed !== total) {
  process.exit(1);
}
