/**
 * ============================================================================
 * SCRIPT DE VERIFICACIÓN: IMPORTS ACTIVOS ELIMINADOS
 * ============================================================================
 * 
 * Verifica que no existan imports activos desde estructuras paralelas
 * (src/store/data/, src/store/view/) en el feature dashboard.
 * 
 * CRITERIOS:
 * 1. NO imports de dynamicStats.js
 * 2. NO imports de CreateProductModal desde src/store/view/
 * 3. NO imports de organizationData.js (excepto getCurrentUser temporal/mock)
 * 4. SÍ imports desde use-cases del feature organization
 * 
 * USO:
 *   node scripts/qa/verify-parallel-imports.mjs
 * 
 * @created 2026-04-17 (Activity #10 - Completar al 100%)
 */

import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '../..');

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Recursively find all files matching extensions in a directory
 */
function findFiles(dir, extensions = ['.js', '.jsx']) {
  const results = [];
  
  try {
    const items = readdirSync(dir);
    
    items.forEach(item => {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        if (item !== 'node_modules' && item !== '.git') {
          results.push(...findFiles(fullPath, extensions));
        }
      } else if (extensions.some(ext => item.endsWith(ext))) {
        results.push(fullPath);
      }
    });
  } catch (err) {
    // Directory doesn't exist or can't be read
  }
  
  return results;
}

function pass(message) {
  log(`   ✅ ${message}`, 'green');
}

function fail(message) {
  log(`   ❌ ${message}`, 'red');
}

function warn(message) {
  log(`   ⚠️  ${message}`, 'yellow');
}

log('\n' + '='.repeat(80), 'cyan');
log('  VERIFICACIÓN: IMPORTS ACTIVOS DESDE ESTRUCTURAS PARALELAS', 'bright');
log('='.repeat(80), 'cyan');

let totalIssues = 0;

// ============================================================================
// CHECK 1: dynamicStats.js NO debe ser importado
// ============================================================================

log('\n🔍 CHECK 1: Verificar que dynamicStats.js NO es importado', 'blue');

const dashboardDir = join(projectRoot, 'src/features/dashboard');
const dashboardFiles = findFiles(dashboardDir, ['.js', '.jsx']);

let foundDynamicStats = false;

dashboardFiles.forEach(file => {
  const content = readFileSync(file, 'utf-8');
  if (content.includes('dynamicStats')) {
    fail(`${file.replace(projectRoot, '')} importa dynamicStats`);
    foundDynamicStats = true;
    totalIssues++;
  }
});

if (!foundDynamicStats) {
  pass('dynamicStats.js NO es importado por ningún archivo de dashboard');
}

// ============================================================================
// CHECK 2: CreateProductModal NO debe importarse desde src/store/view/
// ============================================================================

log('\n🔍 CHECK 2: Verificar que CreateProductModal NO se importa desde src/store/view/', 'blue');

let foundStoreViewImport = false;

dashboardFiles.forEach(file => {
  const content = readFileSync(file, 'utf-8');
  if (content.includes("from '../../../../store/view/components/CreateProductModal'") ||
      content.includes('from "../../../../store/view/components/CreateProductModal"')) {
    fail(`${file.replace(projectRoot, '')} importa CreateProductModal desde src/store/view/`);
    foundStoreViewImport = true;
    totalIssues++;
  }
});

if (!foundStoreViewImport) {
  pass('CreateProductModal NO se importa desde src/store/view/');
}

// ============================================================================
// CHECK 3: Funciones de organizationData.js migradas a use-cases
// ============================================================================

log('\n🔍 CHECK 3: Verificar que funciones críticas usan use-cases', 'blue');

const organizationDataBannedFunctions = [
  'createOrganization',
  'uploadOrganizationLogo',
  'fetchOrganizationFromAPI'
];

let foundBannedImports = 0;

dashboardFiles.forEach(file => {
  const content = readFileSync(file, 'utf-8');
  
  organizationDataBannedFunctions.forEach(fn => {
    // Buscar imports directos de organizationData
    const importRegex = new RegExp(`import.*${fn}.*from.*organizationData`, 'g');
    if (importRegex.test(content)) {
      fail(`${file.replace(projectRoot, '')} importa ${fn} directamente desde organizationData`);
      foundBannedImports++;
      totalIssues++;
    }
  });
});

if (foundBannedImports === 0) {
  pass('Todas las funciones críticas usan use-cases en lugar de organizationData');
}

// ============================================================================
// CHECK 4: Verificar que existen los use-cases creados
// ============================================================================

log('\n🔍 CHECK 4: Verificar que los use-cases existen', 'blue');

const useCasesCreated = [
  'src/features/organization/application/use-cases/create-organization.use-case.js',
  'src/features/organization/application/use-cases/upload-organization-logo.use-case.js',
  'src/features/organization/application/use-cases/fetch-organization-from-api.use-case.js'
];

let allUseCasesExist = true;

useCasesCreated.forEach(useCasePath => {
  const fullPath = join(projectRoot, useCasePath);
  if (existsSync(fullPath)) {
    pass(`${useCasePath} existe`);
  } else {
    fail(`${useCasePath} NO existe`);
    allUseCasesExist = false;
    totalIssues++;
  }
});

// ============================================================================
// CHECK 5: Verificar que las constantes están en domain/
// ============================================================================

log('\n🔍 CHECK 5: Verificar constantes en domain/', 'blue');

const constantsFile = join(projectRoot, 'src/features/organization/domain/constants.js');
if (existsSync(constantsFile)) {
  pass('Constantes de organization en domain/constants.js');
} else {
  fail('Archivo de constantes NO existe');
  totalIssues++;
}

// ============================================================================
// CHECK 6: Advertencias sobre imports temporales
// ============================================================================

log('\n🔍 CHECK 6: Imports temporales permitidos (getCurrentUser)', 'blue');

let getCurrentUserImports = 0;

dashboardFiles.forEach(file => {
  const content = readFileSync(file, 'utf-8');
  if (content.includes('getCurrentUser') && content.includes('organizationData')) {
    getCurrentUserImports++;
  }
});

if (getCurrentUserImports > 0) {
  warn(`${getCurrentUserImports} archivo(s) importan getCurrentUser (temporal/mock - OK por ahora)`);
} else {
  pass('No hay imports de getCurrentUser');
}

// ============================================================================
// RESUMEN FINAL
// ============================================================================

log('\n' + '='.repeat(80), 'cyan');
log('  RESUMEN DE VERIFICACIÓN', 'bright');
log('='.repeat(80), 'cyan');

log(`\n📊 Resultados:`);
log(`   Total de issues: ${totalIssues}`, totalIssues > 0 ? 'red' : 'green');
log(`   Imports temporales: ${getCurrentUserImports}`, 'yellow');

log('\n' + '='.repeat(80), 'cyan');

if (totalIssues === 0) {
  log('🎉 VERIFICACIÓN: APROBADA ✅', 'green');
  log('\nTodos los imports activos de estructuras paralelas han sido eliminados.', 'green');
  log('No hay violaciones arquitectónicas activas.', 'green');
  process.exit(0);
} else {
  log('❌ VERIFICACIÓN: RECHAZADA', 'red');
  log(`\n${totalIssues} violaciones arquitectónicas encontradas.`, 'red');
  log('Revisar y corregir antes de cerrar Activity #10.', 'red');
  process.exit(1);
}
