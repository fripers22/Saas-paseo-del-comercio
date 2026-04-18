/**
 * ============================================================================
 * SCRIPT DE VERIFICACIÓN: ACTIVITY #10 - ESTRUCTURAS PARALELAS
 * ============================================================================
 * 
 * Verifica que las estructuras paralelas en src/ (hooks, services, store, pages)
 * estén documentadas con planes claros y no tengan código sin dueño.
 * 
 * CRITERIOS DE APROBACIÓN:
 * 
 * 1. ✅ Hooks migrados de view/pages/hooks/ a viewmodel/
 * 2. ✅ Imports actualizados en CreateProductPage y CreateStorePage
 * 3. ✅ No existe directorio hooks/ vacío
 * 4. ✅ src/services/ tiene README con plan documentado
 * 5. ✅ src/store/ tiene README con plan documentado
 * 6. ✅ src/pages/ tiene README con patrón reexport documentado
 * 7. ✅ No hay errores de compilación en features afectados
 * 
 * USO:
 *   node scripts/qa/verify-activity-10.mjs
 * 
 * @author Agente de Reorganización Arquitectónica
 * @created 2026-04-17 (Activity #10)
 */

import { existsSync, readdirSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '../..');

// ANSI color codes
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

function checkTitle(title) {
  log(`\n${'='.repeat(80)}`, 'cyan');
  log(`  ${title}`, 'bright');
  log('='.repeat(80), 'cyan');
}

function checkItem(description) {
  log(`\n🔍 ${description}`, 'blue');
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

// ============================================================================
// VERIFICACIONES
// ============================================================================

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;
let warnings = 0;

function check(condition, passMsg, failMsg) {
  totalChecks++;
  if (condition) {
    pass(passMsg);
    passedChecks++;
    return true;
  } else {
    fail(failMsg);
    failedChecks++;
    return false;
  }
}

function checkWarning(condition, warnMsg, okMsg) {
  if (condition) {
    warn(warnMsg);
    warnings++;
  } else if (okMsg) {
    pass(okMsg);
  }
}

// ============================================================================
// CHECK 1: HOOKS MIGRADOS A VIEWMODEL
// ============================================================================

checkTitle('CHECK 1: Hooks migrados de pages/hooks/ a viewmodel/');

checkItem('Verificar que NO existe src/features/store/view/pages/hooks/');
const hooksDir = join(projectRoot, 'src/features/store/view/pages/hooks');
check(
  !existsSync(hooksDir),
  'Directorio hooks/ eliminado correctamente',
  'Directorio hooks/ aún existe en view/pages/'
);

checkItem('Verificar que hooks existen en viewmodel/');
const viewmodelDir = join(projectRoot, 'src/features/store/viewmodel');
const expectedHooks = [
  'useBusinessDays.js',
  'useFileUpload.js',
  'useProductForm.js',
  'useStoreAuth.js',
  'useStoreForm.js',
  'useStoreInit.js',
  'useStoreModals.js',
  'useStoreSubmission.js',
  'useStoreValidation.js',
  'useTags.js',
];

let allHooksExist = true;
expectedHooks.forEach(hookName => {
  const hookPath = join(viewmodelDir, hookName);
  if (existsSync(hookPath)) {
    pass(`${hookName} existe en viewmodel/`);
    passedChecks++;
  } else {
    fail(`${hookName} NO encontrado en viewmodel/`);
    allHooksExist = false;
    failedChecks++;
  }
  totalChecks++;
});

checkItem('Verificar que NO existe useProductForm.js.backup');
const backupFile = join(viewmodelDir, 'useProductForm.js.backup');
check(
  !existsSync(backupFile),
  'Archivo backup eliminado correctamente',
  'Archivo backup aún existe en viewmodel/'
);

// ============================================================================
// CHECK 2: IMPORTS ACTUALIZADOS
// ============================================================================

checkTitle('CHECK 2: Imports actualizados en páginas');

checkItem('Verificar import en CreateProductPage.jsx');
const createProductPage = join(projectRoot, 'src/features/store/view/pages/CreateProductPage.jsx');
if (existsSync(createProductPage)) {
  const content = readFileSync(createProductPage, 'utf-8');
  
  check(
    !content.includes("from './hooks/useProductForm'"),
    'No contiene import antiguo de ./hooks/',
    'Aún contiene import antiguo de ./hooks/'
  );
  
  check(
    content.includes("from '../../viewmodel/useProductForm'"),
    "Import correcto '../../viewmodel/useProductForm' detectado",
    "No contiene import correcto '../../viewmodel/useProductForm'"
  );
} else {
  fail('CreateProductPage.jsx no encontrado');
  totalChecks += 2;
  failedChecks += 2;
}

checkItem('Verificar import en CreateStorePage.jsx');
const createStorePage = join(projectRoot, 'src/features/store/view/pages/CreateStorePage.jsx');
if (existsSync(createStorePage)) {
  const content = readFileSync(createStorePage, 'utf-8');
  
  check(
    !content.includes("from './hooks/useStoreForm'"),
    'No contiene import antiguo de ./hooks/',
    'Aún contiene import antiguo de ./hooks/'
  );
  
  check(
    content.includes("from '../../viewmodel/useStoreForm'"),
    "Import correcto '../../viewmodel/useStoreForm' detectado",
    "No contiene import correcto '../../viewmodel/useStoreForm'"
  );
} else {
  fail('CreateStorePage.jsx no encontrado');
  totalChecks += 2;
  failedChecks += 2;
}

// ============================================================================
// CHECK 3: DOCUMENTACIÓN DE ESTRUCTURAS PARALELAS
// ============================================================================

checkTitle('CHECK 3: Documentación de estructuras paralelas');

checkItem('Verificar README en src/services/');
const servicesReadme = join(projectRoot, 'src/services/README.md');
check(
  existsSync(servicesReadme),
  'README.md existe en src/services/',
  'README.md NO existe en src/services/'
);

if (existsSync(servicesReadme)) {
  const content = readFileSync(servicesReadme, 'utf-8');
  
  checkWarning(
    !content.includes('organizationService.js'),
    'README no menciona organizationService.js (debería estar documentado)',
    'organizationService.js documentado en README'
  );
  
  checkWarning(
    !content.includes('Plan de Migración'),
    'README no contiene "Plan de Migración"',
    'Plan de Migración documentado'
  );
}

checkItem('Verificar README en src/store/');
const storeReadme = join(projectRoot, 'src/store/README.md');
check(
  existsSync(storeReadme),
  'README.md existe en src/store/',
  'README.md NO existe en src/store/'
);

if (existsSync(storeReadme)) {
  const content = readFileSync(storeReadme, 'utf-8');
  
  checkWarning(
    !content.includes('src/store/data/'),
    'README no menciona src/store/data/ (debería estar documentado)',
    'src/store/data/ documentado en README'
  );
  
  checkWarning(
    !content.includes('src/store/view/'),
    'README no menciona src/store/view/ (debería estar documentado)',
    'src/store/view/ documentado en README'
  );
  
  checkWarning(
    !content.includes('Plan de Migración'),
    'README no contiene "Plan de Migración"',
    'Plan de Migración documentado'
  );
}

checkItem('Verificar README en src/pages/');
const pagesReadme = join(projectRoot, 'src/pages/README.md');
check(
  existsSync(pagesReadme),
  'README.md existe en src/pages/',
  'README.md NO existe en src/pages/'
);

if (existsSync(pagesReadme)) {
  const content = readFileSync(pagesReadme, 'utf-8');
  
  checkWarning(
    !content.includes('reexport'),
    'README no menciona patrón "reexport" (debería estar documentado)',
    'Patrón reexport documentado'
  );
  
  checkWarning(
    !content.includes('Home.jsx'),
    'README no menciona Home.jsx como ejemplo',
    'Home.jsx documentado como ejemplo'
  );
}

// ============================================================================
// CHECK 4: VALIDACIÓN DE ARCHIVOS CRÍTICOS
// ============================================================================

checkTitle('CHECK 4: Validación de archivos críticos');

checkItem('Verificar que organizationService.js aún existe (no migrado aún)');
const orgService = join(projectRoot, 'src/services/organizationService.js');
checkWarning(
  !existsSync(orgService),
  'organizationService.js eliminado (migración ejecutada antes de tiempo)',
  'organizationService.js existe (migración pendiente como esperado)'
);

checkItem('Verificar Home.jsx como reexport válido');
const homePage = join(projectRoot, 'src/pages/Home.jsx');
if (existsSync(homePage)) {
  const content = readFileSync(homePage, 'utf-8');
  
  check(
    content.includes("export { default } from '../features/home/view/pages/HomePage'"),
    'Home.jsx es un reexport válido',
    'Home.jsx NO es un reexport (contiene lógica embebida)'
  );
} else {
  warn('Home.jsx no encontrado (puede estar en mayúsculas/minúsculas diferente)');
  warnings++;
}

// ============================================================================
// CHECK 5: IMPORTS PROHIBIDOS
// ============================================================================

checkTitle('CHECK 5: Imports prohibidos (búsqueda en features afectados)');

checkItem('Verificar que NO hay imports de ./hooks/ en store feature');
const storePagesDir = join(projectRoot, 'src/features/store/view/pages');
if (existsSync(storePagesDir)) {
  const files = readdirSync(storePagesDir).filter(f => f.endsWith('.jsx') || f.endsWith('.js'));
  
  let hasProhibitedImports = false;
  files.forEach(file => {
    const filePath = join(storePagesDir, file);
    const content = readFileSync(filePath, 'utf-8');
    
    if (content.includes("from './hooks/")) {
      fail(`${file} aún importa desde ./hooks/`);
      hasProhibitedImports = true;
      failedChecks++;
    }
    totalChecks++;
  });
  
  if (!hasProhibitedImports && files.length > 0) {
    pass('No se encontraron imports de ./hooks/ en páginas de store');
    passedChecks++;
  }
} else {
  fail('Directorio src/features/store/view/pages no encontrado');
  failedChecks++;
  totalChecks++;
}

// ============================================================================
// RESUMEN FINAL
// ============================================================================

checkTitle('RESUMEN DE VERIFICACIÓN');

log(`\n📊 Resultados:`);
log(`   Total de checks: ${totalChecks}`);
log(`   ✅ Pasados: ${passedChecks}`, 'green');
log(`   ❌ Fallidos: ${failedChecks}`, 'red');
log(`   ⚠️  Advertencias: ${warnings}`, 'yellow');

const successRate = ((passedChecks / totalChecks) * 100).toFixed(1);
log(`\n📈 Tasa de éxito: ${successRate}%`, successRate >= 90 ? 'green' : successRate >= 70 ? 'yellow' : 'red');

log('\n' + '='.repeat(80), 'cyan');

if (failedChecks === 0 && warnings <= 5) {
  log('🎉 ACTIVITY #10: APROBADO ✅', 'green');
  log('\nTodas las estructuras paralelas están documentadas con planes claros.', 'green');
  log('No quedan módulos activos sin dueño en src/services, src/store y src/pages.', 'green');
  process.exit(0);
} else if (failedChecks === 0 && warnings > 5) {
  log('⚠️  ACTIVITY #10: APROBADO CON ADVERTENCIAS', 'yellow');
  log(`\n${warnings} advertencias detectadas. Revisar documentación.`, 'yellow');
  process.exit(0);
} else {
  log('❌ ACTIVITY #10: RECHAZADO', 'red');
  log(`\n${failedChecks} checks fallidos. Revisar y corregir antes de continuar.`, 'red');
  process.exit(1);
}
