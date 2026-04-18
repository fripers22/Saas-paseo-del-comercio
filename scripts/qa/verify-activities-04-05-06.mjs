#!/usr/bin/env node
/**
 * Script de verificación para Actividades #4, #5 y #6
 * Features: category, auth, catalog
 * 
 * TAREA-02 - Sprint 1 - Actividades 4-6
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
let checksWarning = 0;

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

async function checkFileHasPattern(filePath, pattern, patternName) {
  const content = await readFileContent(filePath);
  if (!content) {
    return { found: false, skipped: true };
  }

  const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
  const hasPattern = regex.test(content);

  return { found: hasPattern, skipped: false };
}

async function checkFeatureStructure(featureName) {
  log(`\n📦 Verificando estructura de feature ${featureName}...`, 'cyan');

  const requiredDirs = [
    'domain',
    'application',
    'infrastructure',
    'view',
    'viewmodel'
  ];

  const featurePath = path.join(rootDir, 'src', 'features', featureName);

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

async function checkCategoryUseCase() {
  log('\n📝 Verificando use-case de category...', 'cyan');

  const useCasePath = path.join(
    rootDir,
    'src/features/category/application/use-cases/invalidate-products-cache.use-case.js'
  );

  const exists = await fileExists(useCasePath);

  if (exists) {
    log(`  ✅ invalidate-products-cache.use-case.js creado`, 'green');
    checksPassed++;
  } else {
    log(`  ❌ FALTA: invalidate-products-cache.use-case.js`, 'red');
    checksFailed++;
  }
}

async function checkNoFetchInView(featureName) {
  log(`\n🚫 Verificando que NO hay fetch en view/ de ${featureName}...`, 'cyan');

  const viewDir = path.join(rootDir, 'src', 'features', featureName, 'view');

  async function scanDirectory(dir, relativePath = '') {
    let violations = [];

    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relPath = path.join(relativePath, entry.name);

        if (entry.isDirectory()) {
          const subViolations = await scanDirectory(fullPath, relPath);
          violations = violations.concat(subViolations);
        } else if (entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) {
          const content = await readFileContent(fullPath);
          if (content) {
            const hasFetch = /fetch\s*\(/.test(content);
            if (hasFetch) {
              violations.push(relPath);
            }
          }
        }
      }
    } catch (error) {
      // Directorio no existe o no es accesible
    }

    return violations;
  }

  const violations = await scanDirectory(viewDir);

  if (violations.length === 0) {
    log(`  ✅ Ningún archivo de view/ tiene fetch directo`, 'green');
    checksPassed++;
  } else {
    log(`  ❌ ${violations.length} violaciones encontradas:`, 'red');
    violations.forEach(v => log(`     - ${v}`, 'red'));
    checksFailed += violations.length;
  }
}

async function checkNoSupabaseInView(featureName) {
  log(`\n🔐 Verificando que NO hay Supabase en view/ de ${featureName}...`, 'cyan');

  const viewDir = path.join(rootDir, 'src', 'features', featureName, 'view');

  async function scanDirectory(dir) {
    let violations = [];

    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
          const subViolations = await scanDirectory(fullPath);
          violations = violations.concat(subViolations);
        } else if (entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) {
          const content = await readFileContent(fullPath);
          if (content) {
            const hasSupabase = /createClient|from\s*\(\s*['"]|supabase/i.test(content);
            if (hasSupabase) {
              violations.push(entry.name);
            }
          }
        }
      }
    } catch (error) {
      // Directorio no existe
    }

    return violations;
  }

  const violations = await scanDirectory(viewDir);

  if (violations.length === 0) {
    log(`  ✅ Ningún archivo de view/ accede a Supabase`, 'green');
    checksPassed++;
  } else {
    log(`  ⚠️  ${violations.length} archivos con Supabase:`, 'yellow');
    violations.forEach(v => log(`     - ${v}`, 'yellow'));
    checksWarning += violations.length;
  }
}

async function checkAuthFeature() {
  log('\n🔒 Verificando feature auth...', 'cyan');

  const useCases = [
    'login.use-case.js',
    'logout.use-case.js'
  ];

  for (const useCase of useCases) {
    const fullPath = path.join(
      rootDir,
      'src/features/auth/application/use-cases',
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

  // Verificar repositorio
  const repoPath = path.join(
    rootDir,
    'src/features/auth/infrastructure/repositories/auth.repository.js'
  );

  const repoExists = await fileExists(repoPath);

  if (repoExists) {
    log(`  ✅ auth.repository.js existe`, 'green');
    checksPassed++;
  } else {
    log(`  ❌ FALTA: auth.repository.js`, 'red');
    checksFailed++;
  }
}

async function checkCatalogFeature() {
  log('\n📚 Verificando feature catalog...', 'cyan');

  const useCasePath = path.join(
    rootDir,
    'src/features/catalog/application/use-cases/fetch-catalog.use-case.js'
  );

  const exists = await fileExists(useCasePath);

  if (exists) {
    log(`  ✅ fetch-catalog.use-case.js existe`, 'green');
    checksPassed++;
  } else {
    log(`  ❌ FALTA: fetch-catalog.use-case.js`, 'red');
    checksFailed++;
  }

  // Verificar repositorio
  const repoPath = path.join(
    rootDir,
    'src/features/catalog/infrastructure/repositories/catalog.repository.js'
  );

  const repoExists = await fileExists(repoPath);

  if (repoExists) {
    log(`  ✅ catalog.repository.js existe`, 'green');
    checksPassed++;
  } else {
    log(`  ❌ FALTA: catalog.repository.js`, 'red');
    checksFailed++;
  }
}

async function main() {
  log('\n╔════════════════════════════════════════════════════════╗', 'cyan');
  log('║  VERIFICACIÓN: Actividades #4, #5, #6                 ║', 'cyan');
  log('║  Features: category, auth, catalog                     ║', 'cyan');
  log('╚════════════════════════════════════════════════════════╝\n', 'cyan');

  // Actividad #4: Category
  await checkFeatureStructure('category');
  await checkCategoryUseCase();
  await checkNoFetchInView('category');
  await checkNoSupabaseInView('category');

  // Actividad #5: Auth
  await checkFeatureStructure('auth');
  await checkAuthFeature();
  await checkNoFetchInView('auth');
  await checkNoSupabaseInView('auth');

  // Actividad #6: Catalog
  await checkFeatureStructure('catalog');
  await checkCatalogFeature();
  await checkNoFetchInView('catalog');
  await checkNoSupabaseInView('catalog');

  // Resumen final
  log('\n' + '═'.repeat(60), 'cyan');
  log('RESUMEN DE VERIFICACIÓN', 'cyan');
  log('═'.repeat(60), 'cyan');
  log(`✅ Checks pasados:   ${checksPassed}`, 'green');
  log(`❌ Checks fallidos:  ${checksFailed}`, checksFailed > 0 ? 'red' : 'green');
  log(`⚠️  Advertencias:     ${checksWarning}`, 'yellow');
  log('═'.repeat(60) + '\n', 'cyan');

  if (checksFailed === 0) {
    log('🎉 ACTIVIDADES #4, #5, #6 COMPLETADAS', 'green');
    log('✅ Feature category: Limpio arquitectónicamente', 'green');
    log('✅ Feature auth: Arquitectura completa', 'green');
    log('✅ Feature catalog: Arquitectura completa', 'green');
    log('✅ 0 fetch directos en view/ de los 3 features\n', 'green');
    process.exit(0);
  } else {
    log('❌ ACTIVIDADES REQUIEREN CORRECCIONES', 'red');
    log(`   ${checksFailed} verificaciones fallaron\n`, 'red');
    process.exit(1);
  }
}

main().catch(error => {
  log(`\n❌ Error fatal: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
