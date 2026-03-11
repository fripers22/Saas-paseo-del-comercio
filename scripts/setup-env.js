#!/usr/bin/env node
/**
 * Setup ENV: Copia .env.local a .env para que Next.js lo lee en build time
 * Evita redundancia manual manteniendo una única fuente de verdad: .env.local
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const envLocalPath = path.join(projectRoot, '.env.local');
const envPath = path.join(projectRoot, '.env');

try {
  // Verificar que .env.local existe
  if (!fs.existsSync(envLocalPath)) {
    console.warn('⚠️  .env.local no encontrado. Saltando sincronización.');
    process.exit(0);
  }

  // Leer contenido de .env.local
  const envLocalContent = fs.readFileSync(envLocalPath, 'utf-8');
  
  if (!envLocalContent || envLocalContent.trim().length === 0) {
    console.warn('⚠️  .env.local está vacío. No se sincronizará.');
    process.exit(0);
  }

  // Escribir a .env (sobrescribir si existe) con configuración explícita
  fs.writeFileSync(envPath, envLocalContent, { encoding: 'utf-8', flag: 'w' });
  
  // Verificar que se escribió correctamente
  const verifyContent = fs.readFileSync(envPath, 'utf-8');
  if (verifyContent === envLocalContent) {
    console.log(`✅ .env sincronizado desde .env.local (${verifyContent.split('\n').length} líneas)`);
    process.exit(0);
  } else {
    console.warn('⚠️  Verificación fallida: contenido no coincide');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Error sincronizando .env:', error.message);
  process.exit(1);
}
