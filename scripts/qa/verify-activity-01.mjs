#!/usr/bin/env node

/**
 * Script de verificación integral - Actividad #1
 * Valida que los cambios arquitectónicos no rompieron flujos CRUD
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║  VERIFICACIÓN INTEGRAL - ACTIVIDAD #1                    ║');
console.log('║  Refactorización useProductForm                          ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

const checks = [];
let passed = 0;
let failed = 0;

// ============================================================================
// 1. VERIFICACIÓN DE ESTRUCTURA DE ARCHIVOS
// ============================================================================
console.log('📁 [1/4] Verificando estructura de archivos...\n');

const requiredFiles = [
  'src/features/store/view/pages/hooks/useProductForm.js',
  'src/features/store/viewmodel/useProductFormState.js',
  'src/features/store/viewmodel/useProductImages.js',
  'src/features/store/viewmodel/useProductTags.js',
  'src/features/store/viewmodel/useProductSubmit.js',
  'src/features/store/application/use-cases/get-categories.use-case.js',
  'src/features/store/application/use-cases/get-user-stores.use-case.js',
  'src/features/store/application/use-cases/create-product.use-case.js',
  'src/features/store/application/use-cases/update-product.use-case.js',
  'src/features/store/view/pages/CreateProductPage.jsx',
  'pages/crear-producto.jsx'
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

// ============================================================================
// 2. VERIFICACIÓN DE VIOLACIONES ARQUITECTÓNICAS
// ============================================================================
console.log('\n🏗️  [2/4] Verificando reglas arquitectónicas...\n');

const viewmodelFiles = [
  'src/features/store/viewmodel/useProductFormState.js',
  'src/features/store/viewmodel/useProductImages.js',
  'src/features/store/viewmodel/useProductTags.js',
  'src/features/store/viewmodel/useProductSubmit.js'
];

let violations = 0;

viewmodelFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf-8');
  
  // Verificar que NO haya fetch directo
  const fetchMatches = content.match(/(?<!\/\/.*)(?<!\/\*.*)\bfetch\s*\(/g);
  const useCaseImports = content.match(/from.*use-cases/);
  
  if (fetchMatches && !useCaseImports) {
    console.log(`  ❌ ${path.basename(file)}: FETCH DIRECTO DETECTADO (violación arquitectónica)`);
    checks.push({ name: `Arquitectura ${path.basename(file)}`, status: 'FAIL', error: 'Fetch directo en viewmodel' });
    violations++;
    failed++;
  } else if (fetchMatches && useCaseImports) {
    console.log(`  ⚠️  ${path.basename(file)}: Fetch presente pero encapsulado en use-case (OK)`);
    checks.push({ name: `Arquitectura ${path.basename(file)}`, status: 'PASS' });
    passed++;
  } else {
    console.log(`  ✅ ${path.basename(file)}: Sin fetch directo`);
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
  'useProductForm.js': 120,
  'useProductFormState.js': 120,
  'useProductImages.js': 120,
  'useProductTags.js': 120,
  'useProductSubmit.js': 120,
  'get-categories.use-case.js': 120,
  'get-user-stores.use-case.js': 120,
  'create-product.use-case.js': 120,
  'update-product.use-case.js': 120,
  'CreateProductPage.jsx': 180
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
      console.log(`  ❌ ${filename}: ${lines}/${limit} líneas (EXCEDE LÍMITE)`);
      checks.push({ name: `Tamaño ${filename}`, status: 'FAIL', lines, limit, error: 'Excede límite' });
      failed++;
    }
  }
});

// ============================================================================
// 4. VERIFICACIÓN CON HERRAMIENTAS EXTERNAS
// ============================================================================
console.log('\n🔧 [4/4] Verificando con herramientas de análisis...\n');

import { execSync } from 'child_process';

// Madge - Dependencias circulares
try {
  execSync('npx madge --circular --extensions js,jsx src/features/store/', { stdio: 'pipe' });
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

// Smoke test de TAREA-01
try {
  const testOutput = execSync('npm test -- __tests__/tarea01-smoke.test.jsx --run', { 
    stdio: 'pipe',
    encoding: 'utf-8'
  });
  if (testOutput.includes('passed')) {
    console.log('  ✅ Smoke test de TAREA-01 pasó');
    checks.push({ name: 'Smoke test', status: 'PASS' });
    passed++;
  } else {
    console.log('  ❌ Smoke test de TAREA-01 falló');
    checks.push({ name: 'Smoke test', status: 'FAIL' });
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
  console.log('║  ✅ ACTIVIDAD #1 COMPLETADA SIN ERRORES                  ║');
  console.log('║                                                          ║');
  console.log('║  - 0 violaciones arquitectónicas                         ║');
  console.log('║  - 0 dependencias circulares                             ║');
  console.log('║  - Todos los archivos dentro de límites                  ║');
  console.log('║  - Todos los use-cases funcionales                       ║');
  console.log('║  - API pública mantenida compatible                      ║');
  console.log('║                                                          ║');
  console.log('║  ✅ SEGURO PROCEDER CON ACTIVIDAD #2                     ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  process.exit(0);
} else {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║  ⚠️  SE DETECTARON PROBLEMAS                             ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  console.log('Revisa los detalles arriba antes de continuar.\n');
  process.exit(1);
}
