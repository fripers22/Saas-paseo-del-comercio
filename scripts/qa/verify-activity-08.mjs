#!/usr/bin/env node
/**
 * ========================================
 * VERIFICADOR: Actividad #8 - GestionarContactosPage
 * ========================================
 * 
 * Valida que la refactorización de GestionarContactosPage.jsx
 * cumple con los requisitos de Clean Architecture + MVVM.
 * 
 * Checklist:
 * 1. ✅ 4 use-cases creados (get-all, create, update, delete)
 * 2. ✅ 1 viewmodel creado (useContactosViewModel)
 * 3. ✅ 0 fetch violations en página
 * 4. ✅ Página usa viewmodel correctamente
 * 
 * Uso: node scripts/qa/verify-activity-08.mjs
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
console.log(`${colors.cyan}VERIFICACIÓN: Actividad #8 - GestionarContactosPage${colors.reset}`);
console.log(`${colors.cyan}========================================${colors.reset}\n`);

// ========================================
// FASE 1: Verificar Use-Cases
// ========================================
console.log(`${colors.blue}📋 Fase 1: Use-Cases${colors.reset}\n`);

checkFileExists(
  'src/features/administracionBD/application/use-cases/get-all-contactos.use-case.js',
  'Use-case: get-all-contactos creado'
);

checkFileExists(
  'src/features/administracionBD/application/use-cases/create-contacto.use-case.js',
  'Use-case: create-contacto creado'
);

checkFileExists(
  'src/features/administracionBD/application/use-cases/update-contacto.use-case.js',
  'Use-case: update-contacto creado'
);

checkFileExists(
  'src/features/administracionBD/application/use-cases/delete-contacto.use-case.js',
  'Use-case: delete-contacto creado'
);

// ========================================
// FASE 2: Verificar ViewModel
// ========================================
console.log(`\n${colors.blue}📋 Fase 2: ViewModel${colors.reset}\n`);

checkFileExists(
  'src/features/administracionBD/viewmodel/useContactosViewModel.js',
  'ViewModel: useContactosViewModel creado'
);

checkFileContent(
  'src/features/administracionBD/viewmodel/useContactosViewModel.js',
  /import.*getAllContactosUseCase/,
  true,
  'ViewModel: importa getAllContactosUseCase'
);

checkFileContent(
  'src/features/administracionBD/viewmodel/useContactosViewModel.js',
  /import.*createContactoUseCase/,
  true,
  'ViewModel: importa createContactoUseCase'
);

checkFileContent(
  'src/features/administracionBD/viewmodel/useContactosViewModel.js',
  /import.*updateContactoUseCase/,
  true,
  'ViewModel: importa updateContactoUseCase'
);

checkFileContent(
  'src/features/administracionBD/viewmodel/useContactosViewModel.js',
  /import.*deleteContactoUseCase/,
  true,
  'ViewModel: importa deleteContactoUseCase'
);

checkFileContent(
  'src/features/administracionBD/viewmodel/useContactosViewModel.js',
  /export function useContactosViewModel/,
  true,
  'ViewModel: exporta hook correctamente'
);

// ========================================
// FASE 3: Verificar Página
// ========================================
console.log(`\n${colors.blue}📋 Fase 3: GestionarContactosPage.jsx${colors.reset}\n`);

checkFileContent(
  'src/features/administracionBD/view/pages/GestionarContactosPage.jsx',
  /import.*useContactosViewModel/,
  true,
  'Página: importa useContactosViewModel'
);

// Verificar que NO hay fetch directo (CRÍTICO)
const fetchCount = countOccurrences(
  'src/features/administracionBD/view/pages/GestionarContactosPage.jsx',
  /await\s+fetch\(/g
);

totalChecks++;
if (fetchCount === 0) {
  passedChecks++;
  console.log(`${colors.green}✅${colors.reset} Página: 0 fetch violations (antes: 6)`);
} else {
  errors.push(`❌ Página: ${fetchCount} fetch violations encontradas (esperado: 0)`);
  console.log(`${colors.red}❌${colors.reset} Página: ${fetchCount} fetch violations encontradas (esperado: 0)`);
}

// Verificar que NO hay useState/useEffect (lógica en viewmodel)
checkFileContent(
  'src/features/administracionBD/view/pages/GestionarContactosPage.jsx',
  /const\s+\[contactos,\s+setContactos\]/,
  false,
  'Página: NO tiene useState para contactos (delegado a viewmodel)'
);

checkFileContent(
  'src/features/administracionBD/view/pages/GestionarContactosPage.jsx',
  /useEffect.*fetchContactos/,
  false,
  'Página: NO tiene useEffect para fetch (delegado a viewmodel)'
);

// Verificar que usa destructuring del viewmodel
checkFileContent(
  'src/features/administracionBD/view/pages/GestionarContactosPage.jsx',
  /const\s+\{[\s\S]*?contactos[\s\S]*?\}\s+=\s+useContactosViewModel\(\)/,
  true,
  'Página: usa destructuring de useContactosViewModel'
);

// Verificar integración de caché
checkFileContent(
  'src/features/administracionBD/view/pages/GestionarContactosPage.jsx',
  /clearContactosCache/,
  true,
  'Página: integra clearContactosCache'
);

// ========================================
// REPORTE FINAL
// ========================================
console.log(`\n${colors.cyan}========================================${colors.reset}`);
console.log(`${colors.cyan}RESULTADO${colors.reset}`);
console.log(`${colors.cyan}========================================${colors.reset}\n`);

const successRate = Math.round((passedChecks / totalChecks) * 100);

if (passedChecks === totalChecks) {
  console.log(`${colors.green}✅ APROBADO${colors.reset} - ${passedChecks}/${totalChecks} checks pasados (${successRate}%)`);
  console.log(`\n${colors.green}🎉 Actividad #8 completada exitosamente!${colors.reset}\n`);
  process.exit(0);
} else {
  console.log(`${colors.red}❌ RECHAZADO${colors.reset} - ${passedChecks}/${totalChecks} checks pasados (${successRate}%)`);
  console.log(`\n${colors.yellow}Errores encontrados:${colors.reset}\n`);
  errors.forEach(error => console.log(`  ${error}`));
  console.log('');
  process.exit(1);
}
