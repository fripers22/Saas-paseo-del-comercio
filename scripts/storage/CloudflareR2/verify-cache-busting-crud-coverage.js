#!/usr/bin/env node

/**
 * Verifica cobertura de invalidación browser cache-busting (v=)
 * en formularios CRUD solicitados.
 *
 * Estrategia: validación estática de archivos críticos de UI,
 * comprobando import y uso de touchImageUrlsFromData.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

const REQUIRED_FILES = [
  {
    label: 'Productos - create/update',
    file: 'src/features/store/view/pages/hooks/useProductForm.js',
    minCalls: 1,
    mustContain: ['touchImageUrlsFromData', 'result.success']
  },
  {
    label: 'Productos - delete',
    file: 'src/features/dashboard/view/components/ProductsSection.jsx',
    minCalls: 1,
    mustContain: ['touchImageUrlsFromData', 'DELETE']
  },
  {
    label: 'Tiendas - create/update',
    file: 'src/features/store/view/pages/CreateStorePage.jsx',
    minCalls: 2,
    mustContain: ['touchImageUrlsFromData', 'createTiendaWithRelations']
  },
  {
    label: 'Tiendas - delete',
    file: 'src/features/dashboard/view/components/StoreInfoSection.jsx',
    minCalls: 1,
    mustContain: ['touchImageUrlsFromData', 'DELETE']
  },
  {
    label: 'Plazoletas - create/update/delete',
    file: 'src/features/administracionBD/view/pages/AgregarPlazoletaPage.jsx',
    minCalls: 1,
    mustContain: ['touchImageUrlsFromData']
  },
  {
    label: 'Organizaciones - create',
    file: 'src/features/dashboard/view/components/CreateOrganizationModal.jsx',
    minCalls: 2,
    mustContain: ['touchImageUrlsFromData', 'createOrganization']
  },
  {
    label: 'Organizaciones - update',
    file: 'src/features/dashboard/view/components/EditOrganizationModal.jsx',
    minCalls: 2,
    mustContain: ['touchImageUrlsFromData', 'updateOrganization']
  },
  {
    label: 'Organizaciones - delete',
    file: 'src/features/dashboard/view/components/ManageOrganizationPanel.jsx',
    minCalls: 1,
    mustContain: ['touchImageUrlsFromData', 'DELETE']
  },
  {
    label: 'Redes sociales - create/update/delete',
    file: 'src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx',
    minCalls: 2,
    mustContain: ['touchImageUrlsFromData', 'DELETE']
  },
  {
    label: 'Contacto - create/update/delete',
    file: 'src/features/administracionBD/view/pages/GestionarContactosPage.jsx',
    minCalls: 2,
    mustContain: ['touchImageUrlsFromData', 'DELETE']
  }
];

function countOccurrences(content, pattern) {
  const matches = content.match(new RegExp(pattern, 'g'));
  return matches ? matches.length : 0;
}

function analyzeFile(spec) {
  const absPath = path.join(projectRoot, spec.file);

  if (!fs.existsSync(absPath)) {
    return {
      ok: false,
      label: spec.label,
      file: spec.file,
      details: ['Archivo no encontrado']
    };
  }

  const content = fs.readFileSync(absPath, 'utf8');
  const details = [];
  let ok = true;

  const hasImport = /import\s+\{[^}]*touchImageUrlsFromData[^}]*\}\s+from\s+['\"][^'\"]*imageProxy['\"]/m.test(content);
  if (!hasImport) {
    ok = false;
    details.push('Falta import de touchImageUrlsFromData desde imageProxy');
  }

  const calls = countOccurrences(content, 'touchImageUrlsFromData\\s*\\(');
  if (calls < spec.minCalls) {
    ok = false;
    details.push(`Llamadas insuficientes: ${calls}/${spec.minCalls}`);
  }

  for (const token of spec.mustContain) {
    if (!content.includes(token)) {
      ok = false;
      details.push(`No se encontró token requerido: ${token}`);
    }
  }

  if (ok) {
    details.push(`OK import + llamadas (${calls}) + tokens`);
  }

  return {
    ok,
    label: spec.label,
    file: spec.file,
    details
  };
}

console.log('========================================');
console.log('TEST: COBERTURA CACHE-BUSTING CRUD UI');
console.log('========================================\n');

const results = REQUIRED_FILES.map(analyzeFile);
results.forEach((result) => {
  const icon = result.ok ? '✅' : '❌';
  console.log(`${icon} ${result.label}`);
  console.log(`   Archivo: ${result.file}`);
  result.details.forEach((detail) => console.log(`   - ${detail}`));
  console.log('');
});

const passed = results.filter(r => r.ok).length;
const total = results.length;

console.log('----------------------------------------');
console.log(`RESULTADO: ${passed}/${total} checks OK`);
console.log('----------------------------------------\n');

if (passed !== total) {
  process.exit(1);
}
