/**
 * =========================================
 * TEST: BUSCAR CONSOLE.LOGS EN CÓDIGO
 * =========================================
 * 
 * Script para encontrar todos los console.log/error/warn
 * en el código y reportarlos para limpiar la terminal
 * 
 * Uso: node test-find-console-logs.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración
const DIRECTORIES_TO_SCAN = [
  'pages/api/organizaciones',
  'backend/supabase/services/organizacion',
  'backend/supabase/models/organizacion',
  'pages/api/notificaciones',
  'src/features/dashboard'
];

const EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx'];
const CONSOLE_PATTERNS = /console\.(log|error|warn|info|debug)\(/g;

// Colores para terminal
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// Resultados
let totalFiles = 0;
let filesWithConsole = 0;
let totalConsoleCalls = 0;
const results = [];

/**
 * Escanear directorio recursivamente
 */
function scanDirectory(dir) {
  if (!fs.existsSync(dir)) {
    console.log(`${colors.yellow}⚠️  Directorio no existe: ${dir}${colors.reset}`);
    return;
  }

  const items = fs.readdirSync(dir);

  items.forEach(item => {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      // Ignorar node_modules, .next, etc.
      if (!item.startsWith('.') && item !== 'node_modules') {
        scanDirectory(fullPath);
      }
    } else if (stat.isFile()) {
      const ext = path.extname(fullPath);
      if (EXTENSIONS.includes(ext)) {
        totalFiles++;
        scanFile(fullPath);
      }
    }
  });
}

/**
 * Escanear archivo en busca de console
 */
function scanFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    const matches = [];

    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      const match = line.match(CONSOLE_PATTERNS);
      
      if (match) {
        matches.push({
          line: lineNumber,
          content: line.trim(),
          type: match[0]
        });
        totalConsoleCalls++;
      }
    });

    if (matches.length > 0) {
      filesWithConsole++;
      results.push({
        file: filePath,
        matches: matches
      });
    }
  } catch (error) {
    console.error(`${colors.red}❌ Error leyendo ${filePath}: ${error.message}${colors.reset}`);
  }
}

/**
 * Mostrar resultados
 */
function displayResults() {
  console.log('\n' + '='.repeat(80));
  console.log(`${colors.cyan}🔍 BÚSQUEDA DE CONSOLE.LOGS${colors.reset}`);
  console.log('='.repeat(80) + '\n');

  if (results.length === 0) {
    console.log(`${colors.green}✅ ¡NO SE ENCONTRARON CONSOLE LOGS!${colors.reset}`);
    console.log(`   Archivos escaneados: ${totalFiles}`);
    return;
  }

  console.log(`${colors.red}❌ SE ENCONTRARON CONSOLE LOGS:${colors.reset}\n`);

  results.forEach((result, index) => {
    console.log(`${colors.yellow}[${index + 1}] ${result.file}${colors.reset}`);
    console.log(`    ${colors.blue}${result.matches.length} ocurrencia(s)${colors.reset}`);
    
    result.matches.forEach(match => {
      console.log(`    ${colors.cyan}Línea ${match.line}:${colors.reset} ${match.content.substring(0, 80)}`);
    });
    console.log('');
  });

  console.log('='.repeat(80));
  console.log(`${colors.yellow}📊 RESUMEN:${colors.reset}`);
  console.log(`   Archivos escaneados: ${totalFiles}`);
  console.log(`   Archivos con console: ${colors.red}${filesWithConsole}${colors.reset}`);
  console.log(`   Total de console calls: ${colors.red}${totalConsoleCalls}${colors.reset}`);
  console.log('='.repeat(80) + '\n');
}

/**
 * Main
 */
console.log(`${colors.cyan}Iniciando escaneo...${colors.reset}\n`);

DIRECTORIES_TO_SCAN.forEach(dir => {
  console.log(`Escaneando: ${dir}`);
  scanDirectory(dir);
});

displayResults();

// Exit code: 0 si no hay console logs, 1 si hay
process.exit(results.length > 0 ? 1 : 0);
