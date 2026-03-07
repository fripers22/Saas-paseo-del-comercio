#!/usr/bin/env node

/**
 * Diagnóstico de Error 401 en /api/estadisticas/historico
 *
 * Valida:
 * 1) El endpoint requiere autenticación (getAuth)
 * 2) Respuesta real sin cookie de sesión (esperado 401)
 * 3) Estado de rutas relacionadas (kpis, productos/top)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../');

const { supabaseAdmin } = await import(
  pathToFileURL(path.join(projectRoot, 'backend/supabase/config/supabase.client.config.js')).href
);

function okLine(ok, text, extra = '') {
  console.log(`${ok ? '✅' : '❌'} ${text}${extra ? ` -> ${extra}` : ''}`);
  return ok;
}

async function requestJson(url) {
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json'
    }
  });

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  return { status: response.status, ok: response.ok, body };
}

console.log('========================================');
console.log('DIAGNÓSTICO: ERROR 401 ESTADÍSTICAS');
console.log('========================================\n');

let passed = 0;
let total = 0;

const historicoApiPath = path.join(projectRoot, 'pages/api/estadisticas/historico.js');
const servicePath = path.join(projectRoot, 'src/shared/data/estadisticas/estadisticasService.js');
const statsComponentPath = path.join(projectRoot, 'src/features/dashboard/view/components/StatsSectionNew.jsx');

const historicoCode = fs.readFileSync(historicoApiPath, 'utf8');
const serviceCode = fs.readFileSync(servicePath, 'utf8');
const statsComponentCode = fs.readFileSync(statsComponentPath, 'utf8');

total++; if (okLine(historicoCode.includes('getAuth(req)'), 'Endpoint /api/estadisticas/historico requiere getAuth(req)')) passed++;
total++; if (okLine(historicoCode.includes("return res.status(401).json({ error: 'No autenticado' })"), 'Endpoint retorna 401 cuando no hay sesión Clerk')) passed++;
total++; if (okLine(serviceCode.includes('/api/estadisticas/historico?'), 'estadisticasService llama endpoint histórico')) passed++;
total++; if (okLine(statsComponentCode.includes('getEstadisticasPorRango(tiendaId, fechas)'), 'StatsSectionNew consume getEstadisticasPorRango')) passed++;

// Tomar una tienda de ejemplo para query real
const { data: tienda, error: tiendaErr } = await supabaseAdmin
  .from('tienda')
  .select('id')
  .limit(1)
  .maybeSingle();

if (tiendaErr || !tienda?.id) {
  total++; okLine(false, 'No se pudo obtener tienda de ejemplo de la BD', tiendaErr?.message || 'sin datos');
} else {
  const today = new Date();
  const end = today.toISOString().split('T')[0];
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - 7);
  const start = startDate.toISOString().split('T')[0];

  const base = `http://localhost:3000/api/estadisticas`;

  try {
    const historico = await requestJson(`${base}/historico?tiendaId=${tienda.id}&fechaInicio=${start}&fechaFin=${end}`);
    total++; if (okLine(historico.status === 401, 'Llamada sin cookie a /historico devuelve 401 (esperado)', `status=${historico.status}`)) passed++;

    const kpis = await requestJson(`${base}/kpis?tiendaId=${tienda.id}&periodo=30d`);
    total++; if (okLine(kpis.status === 401, 'Llamada sin cookie a /kpis devuelve 401 (esperado)', `status=${kpis.status}`)) passed++;

    const top = await requestJson(`${base}/productos/top?tiendaId=${tienda.id}&metrica=visualizaciones&limit=5`);
    total++; if (okLine(top.status === 401, 'Llamada sin cookie a /productos/top devuelve 401 (esperado)', `status=${top.status}`)) passed++;
  } catch (networkError) {
    total += 3;
    okLine(false, 'No se pudo conectar a http://localhost:3000', networkError.message);
    okLine(false, 'No se pudo probar /kpis', 'servidor local no disponible');
    okLine(false, 'No se pudo probar /productos/top', 'servidor local no disponible');
  }
}

console.log('\n----------------------------------------');
console.log(`RESULTADO: ${passed}/${total} checks OK`);
console.log('----------------------------------------\n');

if (passed !== total) {
  process.exit(1);
}
