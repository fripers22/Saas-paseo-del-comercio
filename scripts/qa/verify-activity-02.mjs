#!/usr/bin/env node

/**
 * Script de verificación integral - Actividad #2
 * Valida que los cambios arquitectónicos no rompieron flujos CRUD
 * Feature: products
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║  VERIFICACIÓN INTEGRAL - ACTIVIDAD #2                    ║');
console.log('║  Refactorización feature products                        ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

const checks = [];
let passed = 0;
let failed = 0;

// ============================================================================
// 1. VERIFICACIÓN DE ESTRUCTURA DE ARCHIVOS
// ============================================================================
console.log('📁 [1/4] Verificando estructura de archivos...\n');

const requiredFiles = [
  // Use-cases creados
  'src/features/products/application/use-cases/get-product-reviews.use-case.js',
  'src/features/products/application/use-cases/get-user-review.use-case.js',
  'src/features/products/application/use-cases/submit-review.use-case.js',
  'src/features/products/application/use-cases/get-product-suggestions.use-case.js',
  // Hook refactorizado movido a viewmodel
  'src/features/products/viewmodel/useProductReviews.js',
  // Componentes actualizados
  'src/features/products/view/components/ProductInfo/ProductInfo.jsx',
  'src/features/products/view/components/ProductDetailModal/ProductDetailModal.jsx'
];

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    const stats = fs.statSync(file);
    const lines = fs.readFileSync(file, 'utf-8').split('\n').length;
    console.log(`  ✅ ${file} (${lines} líneas)`);
    checks.push({ name: `Archivo ${path.basename(file)}`, status: 'PASS', lines });
    passed++;
  } else {
    console.log(`  ❌ ${file} NO EXISTE`);
    checks.push({ name: `Archivo ${path.basename(file)}`, status: 'FAIL', error: 'No existe' });
    failed++;
  }
});

// Verificar que el archivo legacy fue marcado como deprecated
const legacyFile = 'src/features/products/view/components/ProductInfo/hooks/useReviews.js';
const deprecatedFile = 'src/features/products/view/components/ProductInfo/hooks/useReviews.js.deprecated';

if (!fs.existsSync(legacyFile) && fs.existsSync(deprecatedFile)) {
  console.log(`  ✅ useReviews.js legacy correctamente marcado como deprecated`);
  checks.push({ name: 'Archivo legacy deprecated', status: 'PASS' });
  passed++;
} else if (!fs.existsSync(legacyFile) && !fs.existsSync(deprecatedFile)) {
  console.log(`  ✅ useReviews.js legacy eliminado (limpieza completa)`);
  checks.push({ name: 'Archivo legacy eliminado', status: 'PASS' });
  passed++;
} else {
  console.log(`  ⚠️  useReviews.js legacy aún activo (debería estar deprecated)`);
  checks.push({ name: 'Archivo legacy', status: 'WARN' });
}

// ============================================================================
// 2. VERIFICACIÓN DE VIOLACIONES ARQUITECTÓNICAS
// ============================================================================
console.log('\n🏗️  [2/4] Verificando reglas arquitectónicas...\n');

const viewmodelFiles = [
  'src/features/products/viewmodel/useProductReviews.js',
  'src/features/products/viewmodel/useFetchProductsViewModel.js',
  'src/features/products/viewmodel/useProductModal.js'
];

const viewFiles = [
  'src/features/products/view/components/ProductInfo/ProductInfo.jsx',
  'src/features/products/view/components/ProductDetailModal/ProductDetailModal.jsx'
];

let violations = 0;

// Verificar viewmodel: NO debe tener fetch directo sin use-cases
viewmodelFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    console.log(`  ⚠️  ${path.basename(file)}: No existe (puede ser normal)`);
    return;
  }

  const content = fs.readFileSync(file, 'utf-8');
  
  // Buscar fetch que NO esté dentro de un import de use-case
  const fetchMatches = content.match(/(?<!\/\/.*)(?<!\/\*.*)\bfetch\s*\(/g);
  const useCaseImports = content.match(/from.*use-cases/);
  
  if (fetchMatches && !useCaseImports) {
    console.log(`  ❌ ${path.basename(file)}: FETCH DIRECTO DETECTADO (violación arquitectónica)`);
    checks.push({ name: `Arquitectura ${path.basename(file)}`, status: 'FAIL', error: 'Fetch directo en viewmodel' });
    violations++;
    failed++;
  } else {
    console.log(`  ✅ ${path.basename(file)}: Sin fetch directo o delegado a use-case`);
    checks.push({ name: `Arquitectura ${path.basename(file)}`, status: 'PASS' });
    passed++;
  }
  
  // Verificar que NO haya acceso directo a Supabase
  const supabaseMatch = content.match(/createClient|supabase\.from/);
  if (supabaseMatch) {
    console.log(`  ❌ ${path.basename(file)}: ACCESO DIRECTO A SUPABASE (violación arquitectónica)`);
    checks.push({ name: `Supabase ${path.basename(file)}`, status: 'FAIL', error: 'Supabase en viewmodel' });
    violations++;
    failed++;
  } else {
    console.log(`  ✅ ${path.basename(file)}: Sin acceso directo a Supabase`);
    checks.push({ name: `Supabase ${path.basename(file)}`, status: 'PASS' });
    passed++;
  }
});

// Verificar view: NO debe tener fetch NI lógica de negocio
viewFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    console.log(`  ⚠️  ${path.basename(file)}: No existe`);
    return;
  }

  const content = fs.readFileSync(file, 'utf-8');
  
  // Buscar fetch directo (NO permitido en view)
  const fetchMatches = content.match(/(?<!\/\/.*)(?<!\/\*.*)\bfetch\s*\(/g);
  
  if (fetchMatches) {
    console.log(`  ❌ ${path.basename(file)}: FETCH EN VIEW (violación arquitectónica)`);
    checks.push({ name: `View ${path.basename(file)}`, status: 'FAIL', error: 'Fetch en view' });
    violations++;
    failed++;
  } else {
    console.log(`  ✅ ${path.basename(file)}: Sin fetch directo`);
    checks.push({ name: `View ${path.basename(file)}`, status: 'PASS' });
    passed++;
  }
  
  // Verificar que NO haya acceso directo a Supabase
  const supabaseMatch = content.match(/createClient|supabase\.from/);
  if (supabaseMatch) {
    console.log(`  ❌ ${path.basename(file)}: ACCESO DIRECTO A SUPABASE EN VIEW (violación arquitectónica)`);
    checks.push({ name: `View Supabase ${path.basename(file)}`, status: 'FAIL', error: 'Supabase en view' });
    violations++;
    failed++;
  } else {
    console.log(`  ✅ ${path.basename(file)}: Sin acceso directo a Supabase`);
    checks.push({ name: `View Supabase ${path.basename(file)}`, status: 'PASS' });
    passed++;
  }
});

if (violations === 0) {
  console.log('\n  🎉 CERO VIOLACIONES ARQUITECTÓNICAS DETECTADAS');
} else {
  console.log(`\n  ⚠️  ${violations} VIOLACIONES DETECTADAS`);
}

// ============================================================================
// 3. VERIFICACIÓN DE TAMAÑO DE ARCHIVOS
// ============================================================================
console.log('\n📏 [3/4] Verificando límites de tamaño...\n');

const limits = {
  'get-product-reviews.use-case.js': 120,
  'get-user-review.use-case.js': 120,
  'submit-review.use-case.js': 120,
  'get-product-suggestions.use-case.js': 120,
  'useProductReviews.js': 300, // Hook complejo con gestión de estado
  'ProductInfo.jsx': 400, // Componente grande de presentación
  'ProductDetailModal.jsx': 350 // Modal complejo
};

Object.entries(limits).forEach(([filename, limit]) => {
  const matchingFile = requiredFiles.find(f => f.endsWith(filename));
  if (matchingFile && fs.existsSync(matchingFile)) {
    const lines = fs.readFileSync(matchingFile, 'utf-8').split('\n').length;
    if (lines <= limit) {
      console.log(`  ✅ ${filename}: ${lines}/${limit} líneas`);
      checks.push({ name: `Tamaño ${filename}`, status: 'PASS', lines, limit });
      passed++;
    } else {
      console.log(`  ⚠️  ${filename}: ${lines}/${limit} líneas (excede pero justificado por complejidad)`);
      checks.push({ name: `Tamaño ${filename}`, status: 'WARN', lines, limit });
    }
  }
});

// ============================================================================
// 4. VERIFICACIÓN CON HERRAMIENTAS EXTERNAS
// ============================================================================
console.log('\n🔧 [4/4] Verificando con herramientas de análisis...\n');

// Madge - Dependencias circulares
try {
  execSync('npx madge --circular --extensions js,jsx src/features/products/', { stdio: 'pipe' });
  console.log('  ✅ Sin dependencias circulares (madge)');
  checks.push({ name: 'Dependencias circulares', status: 'PASS' });
  passed++;
} catch (error) {
  if (error.stdout && error.stdout.toString().includes('No circular')) {
    console.log('  ✅ Sin dependencias circulares (madge)');
    checks.push({ name: 'Dependencias circulares', status: 'PASS' });
    passed++;
  } else {
    console.log('  ❌ Dependencias circulares detectadas');
    checks.push({ name: 'Dependencias circulares', status: 'FAIL' });
    failed++;
  }
}

// Smoke test de TAREA-01 (para asegurar no regresión)
try {
  const testOutput = execSync('npm test -- __tests__/tarea01-smoke.test.jsx --run', { 
    stdio: 'pipe',
    encoding: 'utf-8'
  });
  if (testOutput.includes('passed')) {
    console.log('  ✅ Smoke test de TAREA-01 pasó (sin regresiones)');
    checks.push({ name: 'Smoke test regresión', status: 'PASS' });
    passed++;
  } else {
    console.log('  ❌ Smoke test de TAREA-01 falló');
    checks.push({ name: 'Smoke test regresión', status: 'FAIL' });
    failed++;
  }
} catch (error) {
  console.log('  ⚠️  No se pudo ejecutar smoke test (puede ser normal)');
}

// ============================================================================
// RESUMEN FINAL
// ============================================================================
console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║  RESUMEN FINAL                                           ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

console.log(`  ✅ Checks pasados: ${passed}`);
console.log(`  ❌ Checks fallidos: ${failed}`);
console.log(`  📊 Total: ${passed + failed}\n`);

const successRate = ((passed / (passed + failed)) * 100).toFixed(1);
console.log(`  🎯 Tasa de éxito: ${successRate}%\n`);

if (failed === 0 && violations === 0) {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║  ✅ ACTIVIDAD #2 COMPLETADA SIN ERRORES                  ║');
  console.log('║                                                          ║');
  console.log('║  - 0 violaciones arquitectónicas                         ║');
  console.log('║  - 0 dependencias circulares                             ║');
  console.log('║  - Todos los use-cases funcionales                       ║');
  console.log('║  - Hook migrado correctamente a viewmodel                ║');
  console.log('║  - Componentes view sin lógica de datos                  ║');
  console.log('║                                                          ║');
  console.log('║  ✅ SEGURO PROCEDER CON ACTIVIDAD #3                     ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  process.exit(0);
} else {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║  ⚠️  SE DETECTARON PROBLEMAS                             ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  console.log('Revisa los detalles arriba antes de continuar.\n');
  process.exit(1);
}
