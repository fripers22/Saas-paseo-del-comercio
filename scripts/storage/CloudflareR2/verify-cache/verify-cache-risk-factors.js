#!/usr/bin/env node

/**
 * Auditoría de factores de riesgo para cache de imágenes.
 * Detecta patrones que pueden generar variaciones de URL y recargas innecesarias.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

const SCAN_FOLDERS = ['src', 'pages', 'components', 'lib'];
const FILE_EXTS = new Set(['.js', '.jsx', '.ts', '.tsx']);

const RISK_PATTERNS = [
  {
    id: 'timestamp-query',
    label: 'Timestamp en query de imágenes (cache busting)',
    regex: /(\?|&)t=\$\{Date\.now\(\)\}|cacheBuster\s*:\s*true|_cacheBust\s*[:=]/i,
    severity: 'high',
  },
  {
    id: 'dynamic-image-url',
    label: 'URL de imagen construida dinámicamente con Date.now()',
    regex: /logoUrl\s*=\s*`\$\{logoUrl\}\$\{separator\}t=\$\{Date\.now\(\)\}`|img\.src\s*=\s*.*Date\.now\(/i,
    severity: 'high',
  },
  {
    id: 'proxy-width-param',
    label: 'Proxy con parámetro de ancho dinámico (puede multiplicar claves)',
    regex: /\/api\/images\/proxy\?url=.*&w=|toProxyUrl\(.*\)\s*\+\s*['"`]\&w=/i,
    severity: 'medium',
  },
  {
    id: 'no-store-or-no-cache',
    label: 'Headers no-cache/no-store en endpoints de imagen',
    regex: /Cache-Control['"`\s,]+.*no-cache|no-store/i,
    severity: 'info',
  },
];

function stripComments(code) {
  if (!code) return '';
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1');
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.git')) continue;
      walk(abs, out);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (FILE_EXTS.has(ext)) out.push(abs);
  }
  return out;
}

function toRel(abs) {
  return path.relative(projectRoot, abs).replace(/\\/g, '/');
}

function countLinesBefore(content, index) {
  return content.slice(0, index).split('\n').length;
}

function main() {
  console.log('========================================');
  console.log('AUDITORÍA DE RIESGOS DE CACHE DE IMÁGENES');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);

  const files = SCAN_FOLDERS.flatMap((folder) => walk(path.join(projectRoot, folder)));
  const findings = [];

  for (const file of files) {
    const originalContent = fs.readFileSync(file, 'utf8');
    const content = stripComments(originalContent);

    for (const pattern of RISK_PATTERNS) {
      pattern.regex.lastIndex = 0;
      let match;
      while ((match = pattern.regex.exec(content)) !== null) {
        findings.push({
          file: toRel(file),
          line: countLinesBefore(content, match.index),
          severity: pattern.severity,
          label: pattern.label,
          sample: match[0].slice(0, 120),
        });

        if (!pattern.regex.global) break;
      }
    }
  }

  const bySeverity = {
    high: findings.filter(f => f.severity === 'high'),
    medium: findings.filter(f => f.severity === 'medium'),
    info: findings.filter(f => f.severity === 'info'),
  };

  console.log('\n▶ RESUMEN');
  console.log(`Hallazgos HIGH: ${bySeverity.high.length}`);
  console.log(`Hallazgos MEDIUM: ${bySeverity.medium.length}`);
  console.log(`Hallazgos INFO: ${bySeverity.info.length}`);

  const top = findings.slice(0, 40);
  if (top.length > 0) {
    console.log('\n▶ MUESTRA DE HALLAZGOS (máx 40)');
    top.forEach((f, idx) => {
      console.log(`${idx + 1}. [${f.severity.toUpperCase()}] ${f.file}:${f.line} -> ${f.label}`);
    });
  }

  if (bySeverity.high.length > 0) {
    console.log('\n⚠️ Hay patrones de alto riesgo que pueden forzar recargas innecesarias de imágenes.');
    process.exit(1);
  }

  console.log('\n✅ No se detectaron patrones de alto riesgo para el cache de imágenes.');
}

main();
