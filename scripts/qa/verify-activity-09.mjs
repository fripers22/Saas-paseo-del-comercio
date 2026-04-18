#!/usr/bin/env node
/**
 * ========================================
 * VERIFICADOR: Actividad #9 - Feature Filtro + Cleanup lib/
 * ========================================
 * 
 * Valida que:
 * - src/features/filtro/index.jsx está refactorizado (MVVM)
 * - lib/ raíz está limpio (solo utilidades shared)
 * - Repositories usan backend/supabase/config/
 * 
 * Checklist:
 * 1. ✅ 2 use-cases creados (search, get-products-cards)
 * 2. ✅ 1 servicio de transformación creado
 * 3. ✅ 1 viewmodel creado (useFiltroViewModel)
 * 4. ✅ 0 fetch violations en index.jsx
 * 5. ✅ lib/supabaseClient.js eliminado
 * 6. ✅ 6 repositories actualizados a backend/supabase/config
 * 7. ✅ lib/ documentado
 * 
 * Uso: node scripts/qa/verify-activity-09.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

// Colores para terminal
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// Estado de verificación
let totalChecks = 0;
let passedChecks = 0;
const errors = [];

/**
 * Verificar que un archivo existe
 */
function checkFileExists(filePath, description) {
  totalChecks++;
  const fullPath = path.join(rootDir, filePath);
  const exists = fs.existsSync(fullPath);
  
  if (exists) {
    passedChecks++;
    console.log(`${colors.green}✅${colors.reset} ${description}`);
    return true;
  } else {
    errors.push(`❌ ${description} - Archivo no encontrado: ${filePath}`);
    console.log(`${colors.red}❌${colors.reset} ${description}`);
    return false;
  }
}

/**
 * Verificar que un archivo NO existe (fue eliminado)
 */
function checkFileNotExists(filePath, description) {
  totalChecks++;
  const fullPath = path.join(rootDir, filePath);
  const exists = fs.existsSync(fullPath);
  
  if (!exists) {
    passedChecks++;
    console.log(`${colors.green}✅${colors.reset} ${description}`);
    return true;
  } else {
    errors.push(`❌ ${description} - Archivo debería estar eliminado: ${filePath}`);
    console.log(`${colors.red}❌${colors.reset} ${description}`);
    return false;
  }
}

/**
 * Verificar contenido de un archivo
 */
function checkFileContent(filePath, pattern, shouldExist, description) {
  totalChecks++;
  const fullPath = path.join(rootDir, filePath);
  
  if (!fs.existsSync(fullPath)) {
    errors.push(`❌ ${description} - Archivo no encontrado: ${filePath}`);
    console.log(`${colors.red}❌${colors.reset} ${description}`);
    return false;
  }
  
  const content = fs.readFileSync(fullPath, 'utf-8');
  const matches = pattern.test(content);
  
  const conditionMet = shouldExist ? matches : !matches;
  
  if (conditionMet) {
    passedChecks++;
    console.log(`${colors.green}✅${colors.reset} ${description}`);
    return true;
  } else {
    errors.push(`❌ ${description}`);
    console.log(`${colors.red}❌${colors.reset} ${description}`);
    return false;
  }
}

/**
 * Contar ocurrencias en un archivo
 */
function countOccurrences(filePath, pattern) {
  const fullPath = path.join(rootDir, filePath);
  
  if (!fs.existsSync(fullPath)) {
    return 0;
  }
  
  const content = fs.readFileSync(fullPath, 'utf-8');
  const matches = content.match(pattern);
  return matches ? matches.length : 0;
}

console.log(`\n${colors.cyan}========================================${colors.reset}`);
console.log(`${colors.cyan}VERIFICACIÓN: Actividad #9 - Feature Filtro + Cleanup lib/${colors.reset}`);
console.log(`${colors.cyan}========================================${colors.reset}\n`);

// ========================================
// FASE 1: Verificar Use-Cases y Servicios
// ========================================
console.log(`${colors.blue}📋 Fase 1: Use-Cases y Servicios${colors.reset}\n`);

checkFileExists(
  'src/features/filtro/application/use-cases/search.use-case.js',
  'Use-case: search creado'
);

checkFileExists(
  'src/features/filtro/application/use-cases/get-products-cards.use-case.js',
  'Use-case: get-products-cards creado'
);

checkFileExists(
  'src/features/filtro/application/services/product-transform.service.js',
  'Servicio: product-transform creado'
);

checkFileContent(
  'src/features/filtro/application/services/product-transform.service.js',
  /export function mapearCategoria/,
  true,
  'Servicio: contiene función mapearCategoria'
);

// ========================================
// FASE 2: Verificar ViewModel
// ========================================
console.log(`\n${colors.blue}📋 Fase 2: ViewModel${colors.reset}\n`);

checkFileExists(
  'src/features/filtro/viewmodel/useFiltroViewModel.js',
  'ViewModel: useFiltroViewModel creado'
);

checkFileContent(
  'src/features/filtro/viewmodel/useFiltroViewModel.js',
  /import.*searchUseCase/,
  true,
  'ViewModel: importa searchUseCase'
);

checkFileContent(
  'src/features/filtro/viewmodel/useFiltroViewModel.js',
  /import.*getProductsCardsUseCase/,
  true,
  'ViewModel: importa getProductsCardsUseCase'
);

checkFileContent(
  'src/features/filtro/viewmodel/useFiltroViewModel.js',
  /export function useFiltroViewModel/,
  true,
  'ViewModel: exporta hook correctamente'
);

// ========================================
// FASE 3: Verificar Página index.jsx
// ========================================
console.log(`\n${colors.blue}📋 Fase 3: index.jsx${colors.reset}\n`);

checkFileContent(
  'src/features/filtro/index.jsx',
  /import.*useFiltroViewModel/,
  true,
  'Página: importa useFiltroViewModel'
);

// Verificar que NO hay fetch directo (CRÍTICO)
const fetchCount = countOccurrences(
  'src/features/filtro/index.jsx',
  /await\s+fetch\(/g
);

totalChecks++;
if (fetchCount === 0) {
  passedChecks++;
  console.log(`${colors.green}✅${colors.reset} Página: 0 fetch violations (antes: 2)`);
} else {
  errors.push(`❌ Página: ${fetchCount} fetch violations encontradas (esperado: 0)`);
  console.log(`${colors.red}❌${colors.reset} Página: ${fetchCount} fetch violations encontradas (esperado: 0)`);
}

// Verificar que NO tiene funciones de lógica de negocio
checkFileContent(
  'src/features/filtro/index.jsx',
  /const mapearCategoria\s*=\s*\(/,
  false,
  'Página: NO tiene función mapearCategoria (delegada a servicio)'
);

checkFileContent(
  'src/features/filtro/index.jsx',
  /const aplicarFiltros\s*=\s*\(/,
  false,
  'Página: NO tiene función aplicarFiltros (delegada a viewmodel)'
);

// Verificar que usa destructuring del viewmodel
checkFileContent(
  'src/features/filtro/index.jsx',
  /const\s+\{[\s\S]*?productos[\s\S]*?\}\s+=\s+useFiltroViewModel\(\)/,
  true,
  'Página: usa destructuring de useFiltroViewModel'
);

// ========================================
// FASE 4: Verificar Cleanup lib/
// ========================================
console.log(`\n${colors.blue}📋 Fase 4: Cleanup lib/ raíz${colors.reset}\n`);

// Verificar que lib/supabaseClient.js fue eliminado
checkFileNotExists(
  'lib/supabaseClient.js',
  'lib/supabaseClient.js eliminado (duplicado)'
);

// Verificar que lib/ está documentado
checkFileExists(
  'lib/README.md',
  'lib/README.md creado'
);

// Verificar que repositories actualizaron imports
const repositories = [
  'src/features/store/infrastructure/repositories/store.repository.js',
  'src/features/products/infrastructure/repositories/product.repository.js',
  'src/features/catalog/infrastructure/repositories/catalog.repository.js',
  'src/features/auth/infrastructure/repositories/auth.repository.js',
  'src/features/category/infrastructure/repositories/category.repository.js',
  'src/features/dashboard/infrastructure/repositories/dashboard.repository.js'
];

repositories.forEach((repo, index) => {
  checkFileContent(
    repo,
    /import.*supabaseClient.*from.*backend\/supabase\/config/,
    true,
    `Repository ${index + 1}/6: usa backend/supabase/config`
  );
});

// ========================================
// REPORTE FINAL
// ========================================
console.log(`\n${colors.cyan}========================================${colors.reset}`);
console.log(`${colors.cyan}RESULTADO${colors.reset}`);
console.log(`${colors.cyan}========================================${colors.reset}\n`);

const successRate = Math.round((passedChecks / totalChecks) * 100);

if (passedChecks === totalChecks) {
  console.log(`${colors.green}✅ APROBADO${colors.reset} - ${passedChecks}/${totalChecks} checks pasados (${successRate}%)`);
  console.log(`\n${colors.green}🎉 Actividad #9 completada exitosamente!${colors.reset}\n`);
  process.exit(0);
} else {
  console.log(`${colors.red}❌ RECHAZADO${colors.reset} - ${passedChecks}/${totalChecks} checks pasados (${successRate}%)`);
  console.log(`\n${colors.yellow}Errores encontrados:${colors.reset}\n`);
  errors.forEach(error => console.log(`  ${error}`));
  console.log('');
  process.exit(1);
}
