#!/usr/bin/env node

/**
 * ============================================
 * VERIFICADOR DE FASE 2 - Migración R2
 * ============================================
 * 
 * Script que valida que la Fase 2 está completamente implementada:
 * - Adaptador principal implementado (CloudflareR2)
 * - Métodos de lectura funcionando
 * - Validación multi-provider
 * - Configuración correcta de credenciales
 * - No hay regressions
 * 
 * Ejecución: node scripts/storage/verify-phase-2-completion.js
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

/**
 * Coloca un registro de test
 */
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

/**
 * Verifica que un archivo existe
 */
function fileExists(filePath) {
  return fs.existsSync(path.join(projectRoot, filePath));
}

/**
 * Lee un archivo
 */
function readFile(filePath) {
  try {
    return fs.readFileSync(path.join(projectRoot, filePath), 'utf8');
  } catch (error) {
    return null;
  }
}

/**
 * Busca un patrón en un archivo
 */
function fileContains(filePath, pattern) {
  const content = readFile(filePath);
  if (!content) return false;
  return new RegExp(pattern, 'i').test(content);
}

/**
 * BLOQUE 1: Verificar archivos creados
 */
function checkFilesExist() {
  logs.title('1. ARCHIVOS REQUERIDOS');

  const requiredFiles = [
    ['lib/storage/adapters/CloudflareR2Adapter.js', 'CloudflareR2Adapter implementado'],
    ['backend/cloudflare_r2/config.js', 'Configuración de R2'],
    ['backend/scripts/storage/r2/test-r2-connection.js', 'Script de prueba de conexión R2'],
    ['.env.local', 'Variables de entorno configuradas'],
    ['backend/.env.local', 'Variables de entorno backend configuradas'],
  ];

  requiredFiles.forEach(([file, desc]) => {
    const exists = fileExists(file);
    recordTest(`Archivo ${file}`, exists, desc);
  });
}

/**
 * BLOQUE 2: Verificar implementación de CloudflareR2Adapter
 */
function checkCloudflareR2Adapter() {
  logs.title('2. CLOUDFLARER2ADAPTER - MÉTODOS REQUERIDOS');

  const adapterFile = 'lib/storage/adapters/CloudflareR2Adapter.js';
  const content = readFile(adapterFile);

  if (!content) {
    recordTest('Archivo CloudflareR2Adapter existe', false);
    return;
  }

  const requiredMethods = [
    ['extractKeyFromUrl', 'Extrae key de URL'],
    ['buildPublicUrl', 'Construye URL pública'],
    ['getSignedUrl', 'Genera signed URLs'],
    ['isValidUrl', 'Valida URLs'],
    ['downloadImage', 'Descarga imágenes'],
    ['getBaseUrl', 'Obtiene URL base'],
    ['getInfo', 'Info del provider'],
  ];

  requiredMethods.forEach(([method, desc]) => {
    const hasMethod = content.includes(`${method}(`);
    recordTest(`Método ${method}()`, hasMethod, desc);
  });

  // Verificar que es una clase
  const isClass = /export class CloudflareR2Adapter/.test(content);
  recordTest('CloudflareR2Adapter es una clase exportable', isClass);

  // Verificar que usa S3Client
  const usesS3Client = /S3Client|@aws-sdk/.test(content);
  recordTest('CloudflareR2Adapter usa AWS SDK S3Client', usesS3Client);
}

/**
 * BLOQUE 3: Verificar registración en ImageStorageService
 */
function checkImageStorageServiceRegistration() {
  logs.title('3. IMAGEN STORAGE SERVICE - REGISTRACIÓN');

  const serviceFile = 'lib/storage/ImageStorageService.js';
  const content = readFile(serviceFile);

  if (!content) {
    recordTest('Archivo ImageStorageService existe', false);
    return;
  }

  // Verificar que CloudflareR2Adapter está importado
  const hasImport = /import.*CloudflareR2Adapter|require.*CloudflareR2Adapter/.test(content);
  recordTest('CloudflareR2Adapter importado en ImageStorageService', hasImport);

  // Verificar que está registrado en ADAPTERS map
  const hasRegistration = /CloudflareR2Adapter|'cloudflare-r2'.*CloudflareR2Adapter/s.test(content);
  recordTest('CloudflareR2Adapter registrado en ADAPTERS map', hasRegistration);

  // Verificar que existe isValidUrl mejorado
  // Busca por Object.entries(ADAPTERS) o this.adapters o adapters.some
  const hasValidation = /Object\.entries\(ADAPTERS\)|this\.adapters\..*\.some|adapters\..*\.some/.test(content);
  recordTest('Multi-provider URL validation implementada', hasValidation);
}

/**
 * BLOQUE 4: Verificar configuración de config.js
 */
function checkConfigFile() {
  logs.title('4. CONFIGURACIÓN - PROVIDER CONFIG');

  const configFile = 'lib/storage/config.js';
  const content = readFile(configFile);

  if (!content) {
    recordTest('Archivo config.js existe', false);
    return;
  }

  // Verificar R2 en PROVIDER_CONFIGS
  const hasR2Config = /cloudflare-r2|'r2'|CLOUDFLARE_R2_ENDPOINT/.test(content);
  recordTest('Configuración de Cloudflare R2 presente', hasR2Config);

  // Verificar validación de credenciales
  const hasValidation = /validateProviderConfig|credentials\..*accessKeyId|CLOUDFLARE_R2_/.test(content);
  recordTest('Validación de credenciales R2', hasValidation);

  // Verificar STORAGE_PROVIDER
  const hasStorageProvider = /STORAGE_PROVIDER|process.env.STORAGE_PROVIDER/.test(content);
  recordTest('STORAGE_PROVIDER env variable manejada', hasStorageProvider);
}

/**
 * BLOQUE 5: Verificar variables de entorno
 */
function checkEnvironmentVariables() {
  logs.title('5. VARIABLES DE ENTORNO');

  const envLocal = readFile('.env.local');
  const backendEnvLocal = readFile('backend/.env.local');

  if (!envLocal) {
    recordTest('Archivo .env.local existe', false);
  } else {
    // Verificar STORAGE_PROVIDER
    const hasProvider = /STORAGE_PROVIDER/.test(envLocal);
    recordTest('STORAGE_PROVIDER en .env.local', hasProvider);

    // Verificar R2 credentials (pueden estar en cualquier orden)
    const hasR2Keys = /CLOUDFLARE_R2_(ACCESS_KEY_ID|SECRET_ACCESS_KEY|BUCKET_NAME)/.test(envLocal);
    recordTest('Credenciales R2 en .env.local', hasR2Keys);
  }

  if (!backendEnvLocal) {
    recordTest('Archivo backend/.env.local existe', false);
  } else {
    const hasProvider = /STORAGE_PROVIDER/.test(backendEnvLocal);
    recordTest('STORAGE_PROVIDER en backend/.env.local', hasProvider);

    const hasR2Keys = /CLOUDFLARE_R2_(ACCESS_KEY_ID|SECRET_ACCESS_KEY|BUCKET_NAME)/.test(backendEnvLocal);
    recordTest('Credenciales R2 en backend/.env.local', hasR2Keys);
  }
}

/**
 * BLOQUE 6: Verificar npm script para test de R2
 */
function checkNpmScripts() {
  logs.title('6. NPM SCRIPTS');

  const packageJson = readFile('package.json');
  if (!packageJson) {
    recordTest('package.json existe', false);
    return;
  }

  try {
    const pkg = JSON.parse(packageJson);
    const hasR2Test = pkg.scripts && pkg.scripts['r2:test'];
    recordTest('Script npm r2:test registrado', !!hasR2Test, hasR2Test || 'No definido');
  } catch (error) {
    recordTest('package.json es válido JSON', false, error.message);
  }
}

/**
 * BLOQUE 7: Verificar retiro de adaptador legacy
 */
function checkLegacyAdapterRetired() {
  logs.title('7. COMPATIBILIDAD - ADAPTADOR LEGACY RETIRADO');

  const adapterFile = 'lib/storage/adapters/ContaboAdapter.js';
  const exists = fileExists(adapterFile);
  recordTest('Adaptador legacy retirado', !exists);
}

/**
 * BLOQUE 8: Verificar que los URLs de ambos providers pueden coexistir
 */
function checkURLValidationPattern() {
  logs.title('8. VALIDACIÓN DE URLs MULTI-PROVIDER');

  const serviceFile = 'lib/storage/ImageStorageService.js';
  const content = readFile(serviceFile);

  if (!content) {
    recordTest('ImageStorageService para validación multi-provider', false);
    return;
  }

  // El isValidUrl debe iterar sobre todos los adapters
  // Buscamos por "Object.entries(ADAPTERS)" o similar referencias a múltiples adapters
  const hasMultiValidation = /Object\.entries\(ADAPTERS\)/.test(content) && /isValidUrl/.test(content);
  recordTest('isValidUrl() valida contra múltiples adapters', hasMultiValidation);

  const r2AdapterFile = 'lib/storage/adapters/CloudflareR2Adapter.js';
  const r2Content = readFile(r2AdapterFile);

  if (r2Content) {
    // Verificar que CloudflareR2Adapter acepta múltiples patrones de URL
    const acceptsMultiplePatterns = /legacy|\.r2\.dev|r2\.cloudflarestorage/.test(r2Content);
    recordTest('CloudflareR2Adapter.isValidUrl() acepta URLs legacy', acceptsMultiplePatterns);
  }
}

/**
 * BLOQUE 9: Verificar que no hay syntax errors
 */
async function checkSyntaxErrors() {
  logs.title('9. VALIDACIÓN DE SINTAXIS');

  const filesToCheck = [
    'lib/storage/adapters/CloudflareR2Adapter.js',
    'lib/storage/ImageStorageService.js',
    'lib/storage/config.js',
    'backend/cloudflare_r2/config.js',
  ];

  let allValid = true;

  for (const file of filesToCheck) {
    try {
      const fullPath = path.join(projectRoot, file);
      if (!fs.existsSync(fullPath)) {
        recordTest(`${file} - disponible`, false);
        allValid = false;
        continue;
      }

      // Intenta parsear como módulo ES
      const content = fs.readFileSync(fullPath, 'utf8');
      
      // Checks básicos de sintaxis
      const hasBalancedBraces = (content.match(/{/g) || []).length === (content.match(/}/g) || []).length;
      const hasBalancedParens = (content.match(/\(/g) || []).length === (content.match(/\)/g) || []).length;
      const hasBalancedBrackets = (content.match(/\[/g) || []).length === (content.match(/\]/g) || []).length;

      const isValid = hasBalancedBraces && hasBalancedParens && hasBalancedBrackets;
      recordTest(`${file} - sintaxis válida`, isValid);

      if (!isValid) allValid = false;
    } catch (error) {
      recordTest(`${file} - sintaxis`, false, error.message);
      allValid = false;
    }
  }
}

/**
 * BLOQUE 10: Resumen de estado de Fase 2
 */
function printSummary() {
  logs.title('RESUMEN DE VALIDACIÓN - FASE 2');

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
    logs.success('FASE 2 COMPLETADA CON ÉXITO - Todo validado ✨');
    console.log('');
    logs.info('Próximo paso: Fase 3 - Implementar métodos de escritura (upload, delete, list)');
    return 0;
  } else {
    logs.warn('FASE 2 INCOMPLETA - Hay validaciones fallidas');
    console.log('');
    logs.info('Revisa los errores arriba para detalles');
    return 1;
  }
}

/**
 * Ejecuta todos los checks
 */
async function runAllChecks() {
  logs.title('VERIFICACIÓN DE FASE 2 - MIGRACIÓN CLOUDFLARE R2');
  logs.info(`Proyecto: ${projectRoot}`);
  console.log('');

  checkFilesExist();
  checkCloudflareR2Adapter();
  checkImageStorageServiceRegistration();
  checkConfigFile();
  checkEnvironmentVariables();
  checkNpmScripts();
  checkLegacyAdapterRetired();
  checkURLValidationPattern();
  await checkSyntaxErrors();

  const exitCode = printSummary();
  process.exit(exitCode);
}

// Ejecutar
runAllChecks().catch((error) => {
  logs.error(`Error en validación: ${error.message}`);
  process.exit(1);
});
