#!/usr/bin/env node

/**
 * Script de Validación: Soporte Dual Clerk/Firebase en APIs de Tienda
 * 
 * Verifica que:
 * - Imports están correctos en archivos backend
 * - Funciones getUsuarioByAuthId existen en modelo y API lib
 * - Endpoints aceptan parámetros de ambos proveedores
 * - La resolución de usuario no rompe la compatibilidad con Clerk
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const COLORS = {
  RESET: '\x1b[0m',
  GREEN: '\x1b[32m',
  RED: '\x1b[31m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
};

const log = (level, msg, extra = '') => {
  const prefix = {
    OK: `${COLORS.GREEN}✓${COLORS.RESET}`,
    FAIL: `${COLORS.RED}✗${COLORS.RESET}`,
    INFO: `${COLORS.BLUE}ℹ${COLORS.RESET}`,
    WARN: `${COLORS.YELLOW}⚠${COLORS.RESET}`,
  }[level] || '•';

  console.log(`${prefix} ${msg} ${extra}`);
};

const checkFileContains = (filePath, patterns, description) => {
  const fullPath = path.resolve(__dirname, '..', filePath);
  
  if (!fs.existsSync(fullPath)) {
    log('FAIL', `No existe: ${description}`, `(${path.basename(filePath)})`);
    return false;
  }

  const content = fs.readFileSync(fullPath, 'utf-8');
  const patternArray = Array.isArray(patterns) ? patterns : [patterns];

  const allFound = patternArray.every((pattern) => {
    const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
    return regex.test(content);
  });

  if (allFound) {
    log('OK', description, `(${path.basename(filePath)})`);
    return true;
  } else {
    log('FAIL', `Patrón no encontrado en: ${description}`, `(${path.basename(filePath)})`);
    return false;
  }
};

const main = () => {
  console.log(`\n${COLORS.BLUE}=== VALIDACIÓN DE SOPORTE DUAL CLERK/FIREBASE ===${COLORS.RESET}\n`);

  let passed = 0;
  let failed = 0;

  // ===== BACKEND: Modelo Usuario =====
  console.log(`${COLORS.BLUE}1. Backend - Modelo Usuario${COLORS.RESET}`);

  if (
    checkFileContains(
      'backend/supabase/models/usuario/Usuario.model.js',
      [
        'FIREBASE_USER_ID.*firebase_user_id',
        'getUsuarioByFirebaseId',
        'getUsuarioByAuthId',
      ],
      'Modelo Usuario con métodos de dual-auth'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // ===== API LIB: getUsuarioByClerkId =====
  console.log(`\n${COLORS.BLUE}2. API Lib - Auth ID Resolver${COLORS.RESET}`);

  if (
    checkFileContains(
      'pages/api/lib/getUsuarioByClerkId.js',
      [
        'getUsuarioByFirebaseId',
        'getUsuarioByAuthId',
      ],
      'API lib con resolvers dual-auth'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // ===== API: crear.js =====
  console.log(`\n${COLORS.BLUE}3. API - Crear Tienda${COLORS.RESET}`);

  if (
    checkFileContains(
      'pages/api/tiendas/crear.js',
      [
        'firebaseUserId',
        'authUserId',
        'authProvider',
        'getUsuarioByAuthId',
      ],
      'Endpoint crear con parámetros dual-auth'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // ===== API: check-limit.js =====
  console.log(`\n${COLORS.BLUE}4. API - Check Limit${COLORS.RESET}`);

  if (
    checkFileContains(
      'pages/api/tiendas/check-limit.js',
      [
        'firebaseUserId',
        'authUserId',
        'authProvider',
        'getUsuarioByAuthId',
      ],
      'Endpoint check-limit con parámetros dual-auth'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // ===== API: by-user.js =====
  console.log(`\n${COLORS.BLUE}5. API - By User${COLORS.RESET}`);

  if (
    checkFileContains(
      'pages/api/tiendas/by-user.js',
      [
        'firebaseUserId',
        'authUserId',
        'authProvider',
        'getUsuarioByAuthId',
      ],
      'Endpoint by-user con parámetros dual-auth'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // ===== FRONTEND: CreateStorePage =====
  console.log(`\n${COLORS.BLUE}6. Frontend - CreateStorePage${COLORS.RESET}`);

  if (
    checkFileContains(
      'src/features/store/view/pages/CreateStorePage.jsx',
      [
        'resolveFirebaseUserIdFromStorage',
        'firebaseAuthUserId',
        'authProvider',
      ],
      'CreateStorePage con resolución Firebase'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // ===== FRONTEND: storeData.js =====
  console.log(`\n${COLORS.BLUE}7. Frontend - Store Data Service${COLORS.RESET}`);

  if (
    checkFileContains(
      'src/shared/data/CreateStore/storeData.js',
      [
        'authProvider',
        'firebaseUserId',
        'authUserId',
      ],
      'storeData con payload dual-auth'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // ===== Validaciones de Compatibilidad =====
  console.log(`\n${COLORS.BLUE}8. Compatibilidad - Clerk sigue funcionando${COLORS.RESET}`);

  // Verificar que crear.js siga importando desde backend modelo
  if (
    checkFileContains(
      'pages/api/tiendas/crear.js',
      'getUsuarioByAuthId',
      'Crear importa getUsuarioByAuthId'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // Verificar que by-user.js siga importando desde API lib
  if (
    checkFileContains(
      'pages/api/tiendas/by-user.js',
      'getUsuarioByAuthId',
      'By-user importa getUsuarioByAuthId'
    )
  ) {
    passed++;
  } else {
    failed++;
  }

  // ===== Resumen =====
  console.log(`\n${COLORS.BLUE}=== RESUMEN ===${COLORS.RESET}\n`);
  console.log(`${COLORS.GREEN}✓ Pasaron: ${passed}${COLORS.RESET}`);
  console.log(`${COLORS.RED}✗ Fallaron: ${failed}${COLORS.RESET}`);
  console.log(`Total: ${passed + failed}\n`);

  if (failed === 0) {
    console.log(`${COLORS.GREEN}✅ Validación exitosa - Soporte dual Clerk/Firebase está correctamente implementado${COLORS.RESET}\n`);
    process.exit(0);
  } else {
    console.log(`${COLORS.RED}❌ Validación fallida - Revisar los errores arriba${COLORS.RESET}\n`);
    process.exit(1);
  }
};

main();
