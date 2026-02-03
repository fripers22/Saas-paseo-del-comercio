/**
 * SCRIPT PARA DETECTAR Y LIMPIAR CONSOLE LOGS EN EL HOME
 * 
 * USO:
 * 1. Para detectar: node clean-console-logs.js
 * 2. Para eliminar: node clean-console-logs.js --remove
 * 3. Para comentar: node clean-console-logs.js --comment
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Obtener __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración
const config = {
  // Directorios a escanear (SOLO HOME)
  directories: [
    'src/features/home'
  ],
  
  // Extensiones de archivos a escanear
  extensions: ['.js', '.jsx', '.ts', '.tsx'],
  
  // Patrones de console a buscar
  consolePatterns: [
    /console\.log\(/g,
    /console\.warn\(/g,
    /console\.error\(/g,
    /console\.info\(/g,
    /console\.debug\(/g,
    /console\.trace\(/g,
    /console\.table\(/g,
    /console\.dir\(/g,
    /console\.clear\(/g
  ],
  
  // Archivos a ignorar
  ignoreFiles: [
    'node_modules',
    '.next',
    'build',
    'dist',
    '.git',
    'vitest.setup.js',
    'vitest.config.js'
  ]
};

// Colores para terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Estadísticas globales
const stats = {
  totalFiles: 0,
  filesWithLogs: 0,
  totalLogs: 0,
  logsRemoved: 0,
  logsCommented: 0,
  byType: {}
};

/**
 * Verifica si un archivo debe ser ignorado
 */
function shouldIgnore(filePath) {
  return config.ignoreFiles.some(ignore => filePath.includes(ignore));
}

/**
 * Verifica si un archivo tiene la extensión correcta
 */
function hasValidExtension(filePath) {
  return config.extensions.some(ext => filePath.endsWith(ext));
}

/**
 * Escanea un directorio recursivamente
 */
function scanDirectory(dirPath, allFiles = []) {
  if (!fs.existsSync(dirPath)) return allFiles;
  
  const files = fs.readdirSync(dirPath);
  
  files.forEach(file => {
    const filePath = path.join(dirPath, file);
    
    if (shouldIgnore(filePath)) return;
    
    if (fs.statSync(filePath).isDirectory()) {
      scanDirectory(filePath, allFiles);
    } else if (hasValidExtension(filePath)) {
      allFiles.push(filePath);
    }
  });
  
  return allFiles;
}

/**
 * Analiza un archivo buscando console logs
 */
function analyzeFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const logs = [];
  
  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    
    // Saltar líneas comentadas
    if (trimmedLine.startsWith('//') || trimmedLine.startsWith('/*') || trimmedLine.startsWith('*')) {
      return;
    }
    
    // Buscar cada tipo de console
    config.consolePatterns.forEach(pattern => {
      const matches = line.match(pattern);
      if (matches) {
        const type = matches[0].replace('console.', '').replace('(', '');
        logs.push({
          line: index + 1,
          content: line,
          type: type,
          pattern: pattern
        });
        
        stats.totalLogs++;
        stats.byType[type] = (stats.byType[type] || 0) + 1;
      }
    });
  });
  
  return { filePath, logs, content };
}

/**
 * Elimina console logs de un archivo
 */
function removeLogs(filePath, logs, content) {
  const lines = content.split('\n');
  let removedCount = 0;
  
  // Marcar líneas para eliminar (de atrás hacia adelante para no afectar índices)
  const linesToRemove = logs.map(log => log.line - 1).sort((a, b) => b - a);
  
  linesToRemove.forEach(lineIndex => {
    const line = lines[lineIndex];
    const trimmedLine = line.trim();
    
    // Si la línea SOLO contiene un console log, eliminarla completamente
    if (trimmedLine.match(/^console\.(log|warn|error|info|debug|trace|table|dir|clear)\(.*\);?$/)) {
      lines.splice(lineIndex, 1);
      removedCount++;
    } else {
      // Si hay más código en la línea, solo comentar el console log
      lines[lineIndex] = line.replace(/console\.(log|warn|error|info|debug|trace|table|dir|clear)\([^)]*\);?/g, '// $&');
      removedCount++;
    }
  });
  
  fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
  stats.logsRemoved += removedCount;
  
  return removedCount;
}

/**
 * Comenta console logs en un archivo
 */
function commentLogs(filePath, logs, content) {
  const lines = content.split('\n');
  let commentedCount = 0;
  
  logs.forEach(log => {
    const lineIndex = log.line - 1;
    const line = lines[lineIndex];
    
    // Solo comentar si no está ya comentado
    if (!line.trim().startsWith('//')) {
      lines[lineIndex] = line.replace(/console\.(log|warn|error|info|debug|trace|table|dir|clear)\(/g, '// console.$1(');
      commentedCount++;
    }
  });
  
  fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
  stats.logsCommented += commentedCount;
  
  return commentedCount;
}

/**
 * Muestra el reporte de un archivo
 */
function showFileReport(result) {
  if (result.logs.length === 0) return;
  
  console.log(`\n${colors.cyan}${colors.bright}📄 ${result.filePath}${colors.reset}`);
  console.log(`${colors.yellow}   Encontrados: ${result.logs.length} console logs${colors.reset}`);
  
  result.logs.forEach(log => {
    const typeColor = log.type === 'error' ? colors.red : 
                      log.type === 'warn' ? colors.yellow :
                      log.type === 'log' ? colors.blue : colors.magenta;
    
    console.log(`${colors.green}   Línea ${log.line}${colors.reset} ${typeColor}[console.${log.type}]${colors.reset}`);
    console.log(`   ${colors.bright}→${colors.reset} ${log.content.trim()}`);
  });
}

/**
 * Muestra estadísticas finales
 */
function showStats(mode) {
  console.log(`\n${colors.bright}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}📊 ESTADÍSTICAS FINALES${colors.reset}`);
  console.log(`${colors.bright}${'='.repeat(60)}${colors.reset}\n`);
  
  console.log(`${colors.green}✓ Archivos escaneados:${colors.reset} ${stats.totalFiles}`);
  console.log(`${colors.yellow}⚠ Archivos con logs:${colors.reset} ${stats.filesWithLogs}`);
  console.log(`${colors.red}✗ Total console logs:${colors.reset} ${stats.totalLogs}`);
  
  console.log(`\n${colors.bright}Tipos de console encontrados:${colors.reset}`);
  Object.entries(stats.byType).forEach(([type, count]) => {
    console.log(`   ${colors.magenta}${type}:${colors.reset} ${count}`);
  });
  
  if (mode === 'remove') {
    console.log(`\n${colors.green}${colors.bright}✓ Console logs eliminados:${colors.reset} ${stats.logsRemoved}`);
  } else if (mode === 'comment') {
    console.log(`\n${colors.yellow}${colors.bright}✓ Console logs comentados:${colors.reset} ${stats.logsCommented}`);
  }
  
  console.log(`\n${colors.bright}${'='.repeat(60)}${colors.reset}\n`);
}

/**
 * Función principal
 */
function main() {
  const args = process.argv.slice(2);
  const mode = args.includes('--remove') ? 'remove' : 
               args.includes('--comment') ? 'comment' : 'detect';
  
  console.log(`${colors.cyan}${colors.bright}🔍 LIMPIADOR DE CONSOLE LOGS${colors.reset}`);
  console.log(`${colors.yellow}Modo: ${mode.toUpperCase()}${colors.reset}\n`);
  
  if (mode === 'detect') {
    console.log(`${colors.blue}ℹ Para eliminar logs, ejecuta: node clean-console-logs.js --remove${colors.reset}`);
    console.log(`${colors.blue}ℹ Para comentar logs, ejecuta: node clean-console-logs.js --comment${colors.reset}\n`);
  }
  
  // Recopilar todos los archivos
  let allFiles = [];
  config.directories.forEach(dir => {
    const dirPath = path.join(__dirname, dir);
    allFiles = allFiles.concat(scanDirectory(dirPath));
  });
  
  stats.totalFiles = allFiles.length;
  console.log(`${colors.green}✓ Escaneando ${stats.totalFiles} archivos...${colors.reset}\n`);
  
  // Analizar cada archivo
  const results = [];
  allFiles.forEach(filePath => {
    const result = analyzeFile(filePath);
    if (result.logs.length > 0) {
      stats.filesWithLogs++;
      results.push(result);
      
      if (mode === 'detect') {
        showFileReport(result);
      } else if (mode === 'remove') {
        const removed = removeLogs(result.filePath, result.logs, result.content);
        console.log(`${colors.green}✓ ${result.filePath}: ${removed} logs eliminados${colors.reset}`);
      } else if (mode === 'comment') {
        const commented = commentLogs(result.filePath, result.logs, result.content);
        console.log(`${colors.yellow}✓ ${result.filePath}: ${commented} logs comentados${colors.reset}`);
      }
    }
  });
  
  // Mostrar estadísticas finales
  showStats(mode);
  
  // Mensaje final
  if (mode === 'detect' && stats.totalLogs > 0) {
    console.log(`${colors.yellow}${colors.bright}⚠ Advertencia:${colors.reset} Se encontraron ${stats.totalLogs} console logs`);
    console.log(`${colors.blue}Ejecuta con --remove para eliminarlos o --comment para comentarlos${colors.reset}\n`);
  } else if (mode !== 'detect' && stats.totalLogs > 0) {
    console.log(`${colors.green}${colors.bright}✓ Limpieza completada exitosamente${colors.reset}\n`);
  } else {
    console.log(`${colors.green}${colors.bright}✓ No se encontraron console logs${colors.reset}\n`);
  }
}

// Ejecutar
main();
