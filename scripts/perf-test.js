#!/usr/bin/env node
/**
 * Script de pruebas de rendimiento multi-perfil usando Lighthouse.
 * Perfiles:
 *  - low-mobile: Slow 4G + CPU 4x
 *  - mid-mobile: Fast 3G + CPU 2x
 *  - desktop: sin throttling
 * Genera resultados en perf-results/fecha-hora.json y resumen markdown.
 */
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import http from 'http';

const PREVIEW_PORT = 5173; // puerto fijo para evitar variaciones
// Construimos comando directo al binario de Vite para evitar dependencia de npx en algunos entornos.
const VITE_BIN = path.join(process.cwd(),'node_modules','vite','bin','vite.js');
const PREVIEW_CMD = ['node', VITE_BIN, 'preview', '--port', String(PREVIEW_PORT)];
const TARGET_URL = `http://localhost:${PREVIEW_PORT}/`;

// Enfocar evaluación en móviles (gama baja, media y alta)
const PROFILES = [
  {
    id: 'low-mobile',
    lhConfig: {
      extends: 'lighthouse:default',
      settings: {
        throttlingMethod: 'devtools',
        formFactor: 'mobile',
        screenEmulation: { mobile: true, width: 360, height: 640, deviceScaleFactor: 2, disabled: false },
        throttling: {
          rttMs: 150,
          throughputKbps: 1600, // Slow 4G aprox
          cpuSlowdownMultiplier: 4,
          requestLatencyMs: 150,
          downloadThroughputKbps: 1600,
          uploadThroughputKbps: 750
        },
        emulatedUserAgent: 'Mozilla/5.0 (Linux; Android 10; Mobile) Chrome/120.0.0.0'
      }
    }
  },
  {
    id: 'mid-mobile',
    lhConfig: {
      extends: 'lighthouse:default',
      settings: {
        throttlingMethod: 'devtools',
        formFactor: 'mobile',
        screenEmulation: { mobile: true, width: 412, height: 732, deviceScaleFactor: 2.5, disabled: false },
        throttling: {
          rttMs: 75,
          throughputKbps: 4000, // Fast 3G/4G
          cpuSlowdownMultiplier: 2,
          requestLatencyMs: 75,
          downloadThroughputKbps: 4000,
          uploadThroughputKbps: 2000
        },
        emulatedUserAgent: 'Mozilla/5.0 (Linux; Android 12; Mobile) Chrome/120.0.0.0'
      }
    }
  }
  ,
  {
    id: 'high-mobile',
    lhConfig: {
      extends: 'lighthouse:default',
      settings: {
        throttlingMethod: 'devtools',
        formFactor: 'mobile',
        screenEmulation: { mobile: true, width: 430, height: 932, deviceScaleFactor: 3, disabled: false }, // p.ej. iPhone Pro Max/Pixel XL
        throttling: {
          rttMs: 20,
          throughputKbps: 20000,
          cpuSlowdownMultiplier: 1,
          requestLatencyMs: 20,
          downloadThroughputKbps: 20000,
          uploadThroughputKbps: 10000
        },
        emulatedUserAgent: 'Mozilla/5.0 (Linux; Android 14; Mobile) Chrome/120.0.0.0'
      }
    }
  }
];

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((resolve, reject) => {
        http.get(url, res => { res.statusCode === 200 ? resolve() : reject(); }).on('error', reject);
      });
      return true;
    } catch (_) {
      await new Promise(r => setTimeout(r, 500));
    }
  }
  throw new Error('Servidor preview no respondió a tiempo.');
}

async function runProfile(chrome, profile) {
  const opts = { logLevel: 'error', port: chrome.port }; // usa puerto del chrome lanzado
  const runnerResult = await lighthouse(TARGET_URL, opts, profile.lhConfig);
  const audits = runnerResult.lhr.audits;
  return {
    id: profile.id,
    performanceScore: runnerResult.lhr.categories.performance.score,
    lcpMs: audits['largest-contentful-paint']?.numericValue,
    fcpMs: audits['first-contentful-paint']?.numericValue,
    ttfbMs: audits['time-to-first-byte']?.numericValue,
    speedIndexMs: audits['speed-index']?.numericValue,
    totalBytes: audits['total-byte-weight']?.numericValue,
    networkRequests: audits['network-requests']?.details?.items?.length || 0
  };
}

async function main() {
  // Asegurar build previa
  if (!fs.existsSync(path.join(process.cwd(),'dist'))) {
    console.log('No existe dist/. Ejecuta primero: npm run build');
    process.exit(1);
  }

  console.log('Iniciando servidor preview...');
  const preview = spawn(PREVIEW_CMD[0], PREVIEW_CMD.slice(1), { stdio: 'ignore' });
  try {
    await waitForServer(TARGET_URL);
  } catch (e) {
    console.error('Error iniciando preview:', e.message);
    preview.kill();
    process.exit(1);
  }

  console.log('Lanzando Chrome para pruebas Lighthouse...');
  const chrome = await launch({ chromeFlags: ['--headless=new','--no-sandbox'] });

  const results = [];
  for (const p of PROFILES) {
    console.log(`Ejecutando perfil: ${p.id}`);
    try {
      const r = await runProfile(chrome, p);
      results.push(r);
      console.log(`✔ ${p.id} LCP=${r.lcpMs}ms FCP=${r.fcpMs}ms Peso=${(r.totalBytes/1024).toFixed(1)}KB`);
    } catch (err) {
      console.error(`✖ Error perfil ${p.id}:`, err.message);
    }
  }

  await chrome.kill();
  preview.kill();

  const outDir = path.join(process.cwd(),'perf-results');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
  const stamp = new Date().toISOString().replace(/[:.]/g,'-');
  const jsonPath = path.join(outDir,`results-${stamp}.json`);
  fs.writeFileSync(jsonPath, JSON.stringify(results,null,2));

  const mdSummary = ['# Resumen pruebas rendimiento', `Fecha: ${new Date().toLocaleString()}`, '', '| Perfil | Perf Score | LCP (ms) | FCP (ms) | TTFB (ms) | SpeedIndex (ms) | Peso (KB) | Requests |', '|--------|------------|----------|----------|-----------|----------------|----------|----------|'];
  for (const r of results) {
    mdSummary.push(`| ${r.id} | ${(r.performanceScore*100).toFixed(0)} | ${r.lcpMs} | ${r.fcpMs} | ${r.ttfbMs} | ${r.speedIndexMs} | ${(r.totalBytes/1024).toFixed(1)} | ${r.networkRequests} |`);
  }
  const mdPath = path.join(outDir,`summary-${stamp}.md`);
  fs.writeFileSync(mdPath, mdSummary.join('\n'));

  console.log('Resultados guardados:');
  console.log(' JSON:', jsonPath);
  console.log(' MD  :', mdPath);

  // Criterios simples de alerta
  const lowMobile = results.find(r => r.id==='low-mobile');
  if (lowMobile && lowMobile.lcpMs > 2500) {
    console.warn('⚠ LCP en low-mobile supera 2500ms. Considerar bajar peso imagen móvil.');
  }
}

main().catch(e => { console.error('Error general:', e); process.exit(1); });
