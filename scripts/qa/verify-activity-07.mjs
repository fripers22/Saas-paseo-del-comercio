#!/usr/bin/env node
/**
 * Script de verificación para Actividad #7
 * Feature: administracionBD - GestionarRedesSocialesPage.jsx
 * 
 * TAREA-02 - Sprint 2 - Actividad 7
 */

import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

// Colores para terminal
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
};

let checksPassed = 0;
let checksFailed = 0;

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readFileContent(filePath) {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    return null;
  }
}

async function checkFeatureStructure() {
  log('\n📦 Verificando estructura de feature administracionBD...', 'cyan');

  const requiredDirs = [
    'domain',
    'application',
    'application/use-cases',
    'infrastructure',
    'infrastructure/repositories',
    'view',
    'viewmodel'
  ];

  const featurePath = path.join(rootDir, 'src', 'features', 'administracionBD');

  for (const dir of requiredDirs) {
    const dirPath = path.join(featurePath, dir);
    const exists = await fileExists(dirPath);

    if (exists) {
      log(`  ✅ ${dir}/ existe`, 'green');
      checksPassed++;
    } else {
      log(`  ❌ FALTA: ${dir}/`, 'red');
      checksFailed++;
    }
  }
}

async function checkUseCases() {
  log('\n📝 Verificando use-cases de redes sociales...', 'cyan');

  const useCases = [
    'get-all-redes-sociales.use-case.js',
    'create-red-social.use-case.js',
    'update-red-social.use-case.js',
    'delete-red-social.use-case.js',
    'upload-icono.use-case.js',
    'delete-icono.use-case.js'
  ];

  for (const useCase of useCases) {
    const fullPath = path.join(
      rootDir,
      'src/features/administracionBD/application/use-cases',
      useCase
    );

    const exists = await fileExists(fullPath);

    if (exists) {
      log(`  ✅ ${useCase}`, 'green');
      checksPassed++;
    } else {
      log(`  ❌ FALTA: ${useCase}`, 'red');
      checksFailed++;
    }
  }
}

async function checkViewModel() {
  log('\n🎯 Verificando viewmodel...', 'cyan');

  const viewModelPath = path.join(
    rootDir,
    'src/features/administracionBD/viewmodel/useRedesSocialesViewModel.js'
  );

  const exists = await fileExists(viewModelPath);

  if (exists) {
    log(`  ✅ useRedesSocialesViewModel.js existe`, 'green');
    checksPassed++;
  } else {
    log(`  ❌ FALTA: useRedesSocialesViewModel.js`, 'red');
    checksFailed++;
  }
}

async function checkNoFetchInPage() {
  log('\n🚫 Verificando que NO hay fetch en GestionarRedesSocialesPage...', 'cyan');

  const pagePath = path.join(
    rootDir,
    'src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx'
  );

  const content = await readFileContent(pagePath);

  if (!content) {
    log(`  ❌ No se pudo leer GestionarRedesSocialesPage.jsx`, 'red');
    checksFailed++;
    return;
  }

  const hasFetch = /fetch\s*\(/.test(content);

  if (!hasFetch) {
    log(`  ✅ GestionarRedesSocialesPage NO tiene fetch directo`, 'green');
    checksPassed++;
  } else {
    log(`  ❌ GestionarRedesSocialesPage todavía tiene fetch directo`, 'red');
    checksFailed++;
  }
}

async function checkPageUsesViewModel() {
  log('\n🔗 Verificando que la página usa el viewmodel...', 'cyan');

  const pagePath = path.join(
    rootDir,
    'src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx'
  );

  const content = await readFileContent(pagePath);

  if (!content) {
    log(`  ❌ No se pudo leer GestionarRedesSocialesPage.jsx`, 'red');
    checksFailed++;
    return;
  }

  const importsViewModel = content.includes('useRedesSocialesViewModel');

  if (importsViewModel) {
    log(`  ✅ Página importa y usa useRedesSocialesViewModel`, 'green');
    checksPassed++;
  } else {
    log(`  ❌ Página NO importa useRedesSocialesViewModel`, 'red');
    checksFailed++;
  }
}

async function checkArchitectureComments() {
  log('\n📖 Verificando comentarios de arquitectura...', 'cyan');

  const pagePath = path.join(
    rootDir,
    'src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx'
  );

  const content = await readFileContent(pagePath);

  if (!content) {
    log(`  ⚠️  No se pudo verificar comentarios`, 'yellow');
    return;
  }

  const hasArchComment = content.includes('ARQUITECTURA') && content.includes('Clean Architecture');

  if (hasArchComment) {
    log(`  ✅ Página tiene comentarios de arquitectura`, 'green');
    checksPassed++;
  } else {
    log(`  ⚠️  Página no tiene comentarios de arquitectura (no crítico)`, 'yellow');
  }
}

async function main() {
  log('\n╔════════════════════════════════════════════════════════╗', 'cyan');
  log('║  VERIFICACIÓN: Actividad #7                            ║', 'cyan');
  log('║  Feature: administracionBD - GestionarRedesSocialesPage║', 'cyan');
  log('╚════════════════════════════════════════════════════════╝\n', 'cyan');

  await checkFeatureStructure();
  await checkUseCases();
  await checkViewModel();
  await checkNoFetchInPage();
  await checkPageUsesViewModel();
  await checkArchitectureComments();

  // Resumen final
  log('\n' + '═'.repeat(60), 'cyan');
  log('RESUMEN DE VERIFICACIÓN', 'cyan');
  log('═'.repeat(60), 'cyan');
  log(`✅ Checks pasados:   ${checksPassed}`, 'green');
  log(`❌ Checks fallidos:  ${checksFailed}`, checksFailed > 0 ? 'red' : 'green');
  log('═'.repeat(60) + '\n', 'cyan');

  if (checksFailed === 0) {
    log('🎉 ACTIVIDAD #7 COMPLETADA', 'green');
    log('✅ Feature administracionBD: estructura completa', 'green');
    log('✅ GestionarRedesSocialesPage: refactorizada correctamente', 'green');
    log('✅ 6 use-cases creados', 'green');
    log('✅ 1 viewmodel creado', 'green');
    log('✅ 0 fetch directo en la página\n', 'green');
    process.exit(0);
  } else {
    log('❌ ACTIVIDAD #7 REQUIERE CORRECCIONES', 'red');
    log(`   ${checksFailed} verificaciones fallaron\n`, 'red');
    process.exit(1);
  }
}

main().catch(error => {
  log(`\n❌ Error fatal: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
