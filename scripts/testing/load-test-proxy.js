#!/usr/bin/env node

/**
 * =========================================
 * LOAD TEST: IMAGE PROXY
 * =========================================
 * 
 * Script para validar performance del proxy de imágenes.
 * Simula 100 requests concurrentes con variantes mixtas.
 * 
 * Uso:
 *   node scripts/testing/load-test-proxy.js [baseUrl] [concurrency]
 * 
 * Ejemplo:
 *   node scripts/testing/load-test-proxy.js http://localhost:3000 50
 * 
 * @author Comercio en Santander
 * @created 2026-03-26
 */

import https from 'https';
import http from 'http';

// =========================================
// CONFIGURACIÓN
// =========================================

const BASE_URL = process.argv[2] || 'http://localhost:3000';
const CONCURRENCY = parseInt(process.argv[3]) || 100;
const VARIANTS = ['thumb', 'medium', 'large'];

// URLs de test (reemplazar con URLs reales de tu R2)
const TEST_IMAGES = [
  'https://example.r2.dev/bucket/photo1-thumb.jpg',
  'https://example.r2.dev/bucket/photo1-medium.jpg',
  'https://example.r2.dev/bucket/photo1-large.jpg',
  'https://example.r2.dev/bucket/photo2-thumb.jpg',
  'https://example.r2.dev/bucket/photo2-medium.jpg',
  'https://example.r2.dev/bucket/photo2-large.jpg',
];

// =========================================
// UTILIDADES
// =========================================

const Colors = {
  RESET: '\x1b[0m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  RED: '\x1b[31m',
  BLUE: '\x1b[34m',
  CYAN: '\x1b[36m',
};

function log(color, label, message) {
  console.log(`${color}[${label}]${Colors.RESET} ${message}`);
}

function getClient(url) {
  return url.startsWith('https') ? https : http;
}

/**
 * Realiza un request HTTP
 */
async function makeRequest(url) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const client = getClient(url);
    
    const request = client.get(url, { timeout: 15000 },  (res) => {
      let size = 0;
      
      res.on('data', (chunk) => {
        size += chunk.length;
      });
      
      res.on('end', () => {
        const duration = Date.now() - startTime;
        resolve({
          statusCode: res.statusCode,
          size,
          duration,
          headers: {
            'cache': res.headers['x-cache'] || 'unknown',
            'cacheControl': res.headers['cache-control'],
          }
        });
      });
    });
    
    request.on('error', (error) => {
      const duration = Date.now() - startTime;
      resolve({
        statusCode: 0,
        size: 0,
        duration,
        error: error.message
      });
    });
    
    request.on('timeout', () => {
      request.destroy();
      const duration = Date.now() - startTime;
      resolve({
        statusCode: 0,
        size: 0,
        duration,
        error: 'TIMEOUT'
      });
    });
  });
}

/**
 * Ejecuta múltiples requests con concurrencia limitada
 */
async function runLoadTest(urls, concurrency) {
  const results = [];
  const queue = [...urls];
  let activeRequests = 0;
  let completed = 0;
  
  return new Promise((resolve) => {
    const processNext = async () => {
      if (queue.length === 0 && activeRequests === 0) {
        resolve(results);
        return;
      }
      
      if (queue.length > 0 && activeRequests < concurrency) {
        const url = queue.shift();
        activeRequests++;
        
        try {
          const result = await makeRequest(url);
          results.push(result);
          completed++;
          
          if (completed % 10 === 0) {
            log(Colors.CYAN, 'PROGRESS', `${completed}/${urls.length} requests completados`);
          }
        } catch (error) {
          results.push({ error: error.message, statusCode: 0, duration: 0, size: 0 });
        } finally {
          activeRequests--;
          processNext();
        }
      } else if (activeRequests > 0) {
        setImmediate(processNext);
      }
    };
    
    for (let i = 0; i < Math.min(concurrency, queue.length); i++) {
      processNext();
    }
  });
}

/**
 * Genera estadísticas de los resultados
 */
function analyzeResults(results) {
  const successful = results.filter(r => r.statusCode === 200 || r.statusCode === 304);
  const failed = results.filter(r => r.statusCode !== 200 && r.statusCode !== 304);
  const timeouts = results.filter(r => r.error === 'TIMEOUT');
  
  const durations = successful.map(r => r.duration).sort((a, b) => a - b);
  const totalSize = successful.reduce((sum, r) => sum + (r.size || 0), 0);
  
  const stats = {
    totalRequests: results.length,
    successful: successful.length,
    failed: failed.length,
    timeouts: timeouts.length,
    successRate: ((successful.length / results.length) * 100).toFixed(2),
    
    timing: {
      minMs: durations[0] || 0,
      maxMs: durations[durations.length - 1] || 0,
      avgMs: durations.length > 0 ? (durations.reduce((a, b) => a + b) / durations.length).toFixed(2) : 0,
      medianMs: durations[Math.floor(durations.length / 2)] || 0,
      p95Ms: durations[Math.floor(durations.length * 0.95)] || 0,
      p99Ms: durations[Math.floor(durations.length * 0.99)] || 0,
    },
    
    size: {
      totalMB: (totalSize / (1024 * 1024)).toFixed(2),
      avgKB: successful.length > 0 ? (totalSize / successful.length / 1024).toFixed(2) : 0,
    },
    
    cacheStats: {
      hits: successful.filter(r => r.headers?.cache === 'HIT').length,
      misses: successful.filter(r => r.headers?.cache === 'MISS').length,
      hitRate: '0%',
    }
  };
  
  if (stats.cacheStats.hits + stats.cacheStats.misses > 0) {
    stats.cacheStats.hitRate = (
      (stats.cacheStats.hits / (stats.cacheStats.hits + stats.cacheStats.misses)) * 100
    ).toFixed(2) + '%';
  }
  
  return stats;
}

/**
 * Imprime reporte
 */
function printReport(stats) {
  console.log('\n' + '='.repeat(60));
  console.log(Colors.BLUE + 'LOAD TEST RESULTS' + Colors.RESET);
  console.log('='.repeat(60) + '\n');
  
  log(Colors.CYAN, 'SUMMARY', `${stats.totalRequests} requests, ${CONCURRENCY}x concurrencia`);
  log(stats.successful === stats.totalRequests ? Colors.GREEN : Colors.YELLOW, 
      'SUCCESS', 
      `${stats.successful}/${stats.totalRequests} (${stats.successRate}%)`);
  
  if (stats.failed > 0) {
    log(Colors.RED, 'FAILED', `${stats.failed} requests`);
  }
  
  if (stats.timeouts > 0) {
    log(Colors.RED, 'TIMEOUTS', `${stats.timeouts} requests`);
  }
  
  console.log('\n' + Colors.BLUE + '--- TIMING (ms) ---' + Colors.RESET);
  log(Colors.CYAN, 'MIN', `${stats.timing.minMs}ms`);
  log(Colors.CYAN, 'AVG', `${stats.timing.avgMs}ms`);
  log(Colors.CYAN, 'MEDIAN', `${stats.timing.medianMs}ms`);
  log(Colors.CYAN, 'P95', `${stats.timing.p95Ms}ms`);
  log(Colors.CYAN, 'P99', `${stats.timing.p99Ms}ms`);
  log(Colors.CYAN, 'MAX', `${stats.timing.maxMs}ms`);
  
  console.log('\n' + Colors.BLUE + '--- DATA TRANSFER ---' + Colors.RESET);
  log(Colors.CYAN, 'TOTAL', `${stats.size.totalMB}MB`);
  log(Colors.CYAN, 'AVG PER REQUEST', `${stats.size.avgKB}KB`);
  
  console.log('\n' + Colors.BLUE + '--- CACHE STATS ---' + Colors.RESET);
  log(Colors.GREEN, 'HITS', `${stats.cacheStats.hits}`);
  log(Colors.YELLOW, 'MISSES', `${stats.cacheStats.misses}`);
  log(stats.cacheStats.hitRate === '0%' ? Colors.RED : Colors.GREEN, 
      'HIT RATE', 
      `${stats.cacheStats.hitRate}`);
  
  console.log('\n' + '='.repeat(60));
  console.log(Colors.BLUE + 'Objetivo: <5s promedio, >70% hit rate, 0 timeouts' + Colors.RESET);
  console.log('='.repeat(60) + '\n');
}

// =========================================
// MAIN
// =========================================

(async () => {
  log(Colors.BLUE, 'START', `Load test iniciado: ${BASE_URL}`);
  log(Colors.CYAN, 'CONFIG', `${CONCURRENCY}x concurrencia, ${TEST_IMAGES.length} imágenes`);
  
  // Generar URLs del proxy
  const proxyUrls = TEST_IMAGES.map(imageUrl => {
    const encoded = encodeURIComponent(imageUrl);
    return `${BASE_URL}/api/images/proxy?url=${encoded}`;
  });
  
  // Repetir URLs para llegar a 100 requests
  const testUrls = [];
  while (testUrls.length < CONCURRENCY) {
    testUrls.push(...proxyUrls);
  }
  testUrls.length = CONCURRENCY;
  
  console.log(`📊 Ejecutando ${testUrls.length} requests...\n`);
  
  const startTime = Date.now();
  const results = await runLoadTest(testUrls, CONCURRENCY);
  const totalDuration = Date.now() - startTime;
  
  const stats = analyzeResults(results);
  printReport(stats);
  
  log(Colors.CYAN, 'TOTAL TIME', `${(totalDuration / 1000).toFixed(2)}s`);
  
  // Exit code: 0 si exitoso, 1 si hay fallos
  const exitCode = stats.successful === stats.totalRequests ? 0 : 1;
  process.exit(exitCode);
})();
