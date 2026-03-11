#!/usr/bin/env node

/**
 * ============================================
 * VERIFICADOR DE FASE 3 - Métodos de Escritura
 * ============================================
 * 
 * Script que valida que la Fase 3 está completamente implementada:
 * - Métodos de escritura en CloudflareR2Adapter (upload, delete, list)
 * - Estos métodos registrados en ImageStorageService
 * - Endpoints críticos refactorizados para usar capa unificada
 * - No regresiones en métodos de lectura
 * 
 * Ejecución: npm run verify:phase-3
 * 
 * @created 2026-02-22
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '../../../');

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const logs = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.error(`${colors.red}❌ ${msg}${colors.reset}`),
  warn: (msg) => console.warn(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  title: (msg) => console.log(`\n${colors.cyan}▶ ${msg}${colors.reset}`),
};

// Resultados acumulados
const results = {
  tests: [],
  passCount: 0,
  failCount: 0,
};

function recordTest(name, passed, details = '') {
  results.tests.push({ name, passed, details });
  if (passed) {
    results.passCount++;
    logs.success(name);
    if (details) logs.info(`  ${details}`);
  } else {
    results.failCount++;
    logs.error(name);
    if (details) logs.info(`  ${details}`);
  }
}

function fileExists(filePath) {
  return fs.existsSync(path.join(projectRoot, filePath));
}

function readFile(filePath) {
  try {
    return fs.readFileSync(path.join(projectRoot, filePath), 'utf8');
  } catch (error) {
    return null;
  }
}

function fileContains(filePath, pattern) {
  const content = readFile(filePath);
  if (!content) return false;
  return new RegExp(pattern, 'i').test(content);
}

/**
 * BLOQUE 1: Métodos de escritura en CloudflareR2Adapter
 */
function checkWriteMethods() {
  logs.title('1. MÉTODOS DE ESCRITURA - CloudflareR2Adapter');

  const adapterFile = 'lib/storage/adapters/CloudflareR2Adapter.js';
  const content = readFile(adapterFile);

  if (!content) {
    recordTest('Archivo CloudflareR2Adapter existe', false);
    return;
  }

  const writeMethods = [
    ['uploadImage', 'Subir imagen simple'],
    ['uploadImageWithVariants', 'Subir imagen con variantes'],
    ['deleteImage', 'Eliminar por key'],
    ['deleteImageByUrl', 'Eliminar por URL'],
    ['listImages', 'Listar imágenes de carpeta'],
  ];

  writeMethods.forEach(([method, desc]) => {
    const hasMethod = new RegExp(`async\\s+${method}\\s*\\(|${method}\\s*\\([^)]*\\)\\s*\\{`).test(content);
    recordTest(`Método ${method}()`, hasMethod, desc);
  });

  // Verificar imports de S3 para escritura
  const hasWriteImports = /PutObjectCommand|DeleteObjectCommand|ListObjectsV2Command/.test(content);
  recordTest('Imports de escritura S3 presentes', hasWriteImports);

  // Verificar helper methods
  const hasHelpers = /_getExtensionFromMime|_getFolderPrefix/.test(content);
  recordTest('Métodos helper (_getExtensionFromMime, _getFolderPrefix)', hasHelpers);
}

/**
 * BLOQUE 2: Métodos en ImageStorageService
 */
function checkServiceMethods() {
  logs.title('2. MÉTODOS EN ImageStorageService');

  const serviceFile = 'lib/storage/ImageStorageService.js';
  const content = readFile(serviceFile);

  if (!content) {
    recordTest('Archivo ImageStorageService existe', false);
    return;
  }

  const serviceMethods = [
    ['uploadImage', 'Delegación async a adapter'],
    ['uploadImageWithVariants', 'Delegación async a adapter'],
    ['deleteImage', 'Delegación async a adapter'],
    ['deleteImageByUrl', 'Delegación async a adapter'],
    ['listImages', 'Delegación async a adapter'],
  ];

  serviceMethods.forEach(([method, desc]) => {
    const hasMethod = new RegExp(`async\\s+${method}\\s*\\(`).test(content);
    recordTest(`Método ${method}()`, hasMethod, desc);
  });

  // Verificar que los métodos delegan al adapter
  const hasDelegation = /this\.adapter\.uploadImage|this\.adapter\.deleteImage/.test(content);
  recordTest('Métodos delegan correctamente al adapter', hasDelegation);
}

/**
 * BLOQUE 3: Endpoints críticos refactorizados
 */
function checkEndpointRefactoring() {
  logs.title('3. ENDPOINTS CRÍTICOS REFACTORIZADOS');

  const criticalEndpoints = [
    ['pages/api/tiendas/[id]/update.js', 'debe importar ImageStorageService, no S3Client directo'],
    ['pages/api/tiendas/[id]/delete.js', 'debe importar ImageStorageService, no S3Client directo'],
    ['pages/api/imagenes/delete.js', 'debe importar ImageStorageService'],
    ['pages/api/images/signed.js', 'debe importar ImageStorageService'],
    ['pages/api/upload/image.js', 'debe importar ImageStorageService, no servicio legacy'],
    ['pages/api/upload/producto-imagen.js', 'debe importar ImageStorageService, no servicio legacy'],
    ['pages/api/imagenes/upload.js', 'debe importar ImageStorageService, no servicio legacy'],
    ['pages/api/images/upload-with-variants.js', 'debe importar ImageStorageService, no servicio legacy'],
    ['pages/api/plazoletas/[id].js', 'debe importar ImageStorageService, no servicio legacy'],
    ['pages/api/organizaciones/[id]/imagenes.js', 'debe importar ImageStorageService, no servicio legacy'],
    ['pages/api/products/[id]/reviews.js', 'debe importar ImageStorageService, no servicio legacy'],
  ];

  criticalEndpoints.forEach(([endpoint, requirement]) => {
    const content = readFile(endpoint);
    
    if (!content) {
      recordTest(`${endpoint} existe`, false, requirement);
      return;
    }

    // Verificar que importa servicio unificado, no legacy
    const importsUnified = /from\s+['"].*ImageStorageService|from\s+['"]@\/lib\/storage/.test(content);
    const importsLegacy = /from\s+['"].*legacy_images\/service|from\s+['"].*backend\/legacy_images/.test(content);

    recordTest(
      `${endpoint} refactorizado`,
      importsUnified && !importsLegacy,
      requirement
    );
  });

  const productsService = readFile('backend/supabase/services/products.service.js');
  if (!productsService) {
    recordTest('backend/supabase/services/products.service.js existe', false);
  } else {
    const hasUnified = /from\s+['"].*lib\/storage\/ImageStorageService/.test(productsService);
    const hasLegacy = /legacy_images\/service/.test(productsService);
    recordTest(
      'backend/supabase/services/products.service.js refactorizado',
      hasUnified && !hasLegacy,
      'debe usar ImageStorageService sin import dinámico legacy'
    );
  }
}

/**
 * BLOQUE 4: Métodos de lectura sin regressions
 */
function checkReadMethodsIntact() {
  logs.title('4. MÉTODOS DE LECTURA - SIN REGRESSIONS');

  const adapterFile = 'lib/storage/adapters/CloudflareR2Adapter.js';
  const content = readFile(adapterFile);

  if (!content) {
    recordTest('Archivo CloudflareR2Adapter existe', false);
    return;
  }

  const readMethods = [
    ['downloadImage', 'Descargar imagen'],
    ['getSignedUrl', 'Generar signed URL'],
    ['buildPublicUrl', 'Construir URL pública'],
    ['isValidUrl', 'Validar URL'],
  ];

  readMethods.forEach(([method, desc]) => {
    const hasMethod = new RegExp(`async\\s+${method}|${method}\\s*\\(`).test(content);
    recordTest(`Método ${method}() intacto`, hasMethod, desc);
  });
}

/**
 * BLOQUE 5: Validación de sintaxis
 */
async function checkSyntaxErrors() {
  logs.title('5. VALIDACIÓN DE SINTAXIS');

  const filesToCheck = [
    'lib/storage/adapters/CloudflareR2Adapter.js',
    'lib/storage/ImageStorageService.js',
  ];

  for (const file of filesToCheck) {
    try {
      const fullPath = path.join(projectRoot, file);
      if (!fs.existsSync(fullPath)) {
        recordTest(`${file} - disponible`, false);
        continue;
      }

      const content = fs.readFileSync(fullPath, 'utf8');
      
      const hasBalancedBraces = (content.match(/{/g) || []).length === (content.match(/}/g) || []).length;
      const hasBalancedParens = (content.match(/\(/g) || []).length === (content.match(/\)/g) || []).length;
      const hasBalancedBrackets = (content.match(/\[/g) || []).length === (content.match(/\]/g) || []).length;

      const isValid = hasBalancedBraces && hasBalancedParens && hasBalancedBrackets;
      recordTest(`${file} - sintaxis válida`, isValid);
    } catch (error) {
      recordTest(`${file} - sintaxis`, false, error.message);
    }
  }
}

/**
 * BLOQUE 6: Verificación de contrato de interfaz
 */
function checkInterfaceContract() {
  logs.title('6. CONTRATO DE INTERFAZ');

  const adapterFile = 'lib/storage/adapters/CloudflareR2Adapter.js';
  const content = readFile(adapterFile);

  if (!content) {
    recordTest('Interfaz completa en CloudflareR2Adapter', false);
    return;
  }

  // Métodos que DEBE tener cualquier adapter (READ)
  const requiredReadMethods = [
    'downloadImage',
    'getSignedUrl',
    'buildPublicUrl',
    'isValidUrl',
    'getInfo',
  ];

  // Métodos que DEBE tener cualquier adapter (WRITE)
  const requiredWriteMethods = [
    'uploadImage',
    'deleteImage',
    'deleteImageByUrl',
    'listImages',
  ];

  const allMethods = [...requiredReadMethods, ...requiredWriteMethods];
  const allImplemented = allMethods.every(method => 
    new RegExp(`async\\s+${method}|${method}\\s*\\(|${method}\\s*=`).test(content)
  );

  recordTest(
    'Interfaz completa implementada',
    allImplemented,
    `${allMethods.length} métodos requeridos`
  );
}

/**
 * BLOQUE 7: Resumen de estado de Fase 3
 */
function printSummary() {
  logs.title('RESUMEN DE VALIDACIÓN - FASE 3');

  const total = results.tests.length;
  const passed = results.passCount;
  const failed = results.failCount;
  const percentage = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;

  console.log('');
  console.log(`  ${colors.green}✓ Pasadas:${colors.reset}  ${passed}/${total}`);
  console.log(`  ${colors.red}✗ Fallidas:${colors.reset}  ${failed}/${total}`);
  console.log(`  ${colors.cyan}% Éxito:${colors.reset}   ${percentage}%`);
  console.log('');

  if (failed === 0) {
    logs.success('FASE 3 COMPLETADA CON ÉXITO - Todo validado ✨');
    console.log('');
    logs.info('Próximo paso: Fase 4 - Migrar imágenes históricas a R2');
    return 0;
  } else {
    logs.warn('FASE 3 INCOMPLETA - Hay validaciones fallidas');
    console.log('');
    logs.info('Revisa los errores arriba para detalles');
    return 1;
  }
}

/**
 * Ejecuta todos los checks
 */
async function runAllChecks() {
  logs.title('VERIFICACIÓN DE FASE 3 - MÉTODOS DE ESCRITURA');
  logs.info(`Proyecto: ${projectRoot}`);
  console.log('');

  checkWriteMethods();
  checkServiceMethods();
  checkEndpointRefactoring();
  checkReadMethodsIntact();
  await checkSyntaxErrors();
  checkInterfaceContract();

  const exitCode = printSummary();
  process.exit(exitCode);
}

// Ejecutar
runAllChecks().catch((error) => {
  logs.error(`Error en validación: ${error.message}`);
  process.exit(1);
});
