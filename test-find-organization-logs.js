/**
 * Test para detectar console.log en archivos de organización
 * Busca todos los console statements en archivos relacionados con organizaciones
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Archivos a revisar
const filesToCheck = [
  'src/features/dashboard/view/components/CreateOrganizationModal.jsx',
  'src/features/dashboard/view/components/EditOrganizationModal.jsx',
  'src/features/dashboard/view/components/OrganizationSection.jsx',
  'src/features/dashboard/view/components/ManageOrganizationPanel.jsx',
  'src/store/data/organizationData.js',
  'pages/api/organizaciones/index.js',
  'pages/api/organizaciones/[id].js',
  'pages/api/organizaciones/[id]/imagenes.js',
  'backend/supabase/services/organizacion/organizacion.service.js',
  'backend/supabase/models/organizacion/Organizacion.model.js',
];

// Patrones de console statements
const consolePatterns = [
  /console\.log\(/g,
  /console\.error\(/g,
  /console\.warn\(/g,
  /console\.info\(/g,
  /console\.debug\(/g,
  /console\.trace\(/g,
];

let totalLogsFound = 0;
const results = [];

console.log('🔍 Buscando console statements en archivos de organización...\n');

filesToCheck.forEach(relativePath => {
  const filePath = path.join(__dirname, relativePath);
  
  // Verificar si el archivo existe
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  Archivo no encontrado: ${relativePath}`);
    return;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  
  let fileLogsCount = 0;
  const fileResults = [];

  lines.forEach((line, index) => {
    consolePatterns.forEach(pattern => {
      const matches = line.match(pattern);
      if (matches) {
        fileLogsCount += matches.length;
        totalLogsFound += matches.length;
        fileResults.push({
          line: index + 1,
          content: line.trim(),
          type: pattern.source.replace(/console\.|\\|\(|\/g/g, '')
        });
      }
    });
  });

  if (fileLogsCount > 0) {
    results.push({
      file: relativePath,
      count: fileLogsCount,
      logs: fileResults
    });
  }
});

// Mostrar resultados
console.log('═══════════════════════════════════════════════════════════\n');

if (totalLogsFound === 0) {
  console.log('✅ No se encontraron console statements en los archivos de organización');
  console.log('✅ La terminal y consola están limpias en la sección de organizaciones\n');
} else {
  console.log(`📊 Total de console statements encontrados: ${totalLogsFound}\n`);
  console.log('═══════════════════════════════════════════════════════════\n');

  results.forEach(({ file, count, logs }) => {
    console.log(`📁 ${file}`);
    console.log(`   └─ ${count} console statement${count > 1 ? 's' : ''} encontrado${count > 1 ? 's' : ''}`);
    
    logs.forEach(({ line, content, type }) => {
      console.log(`      Línea ${line}: console.${type}`);
      console.log(`      └─ ${content.substring(0, 80)}${content.length > 80 ? '...' : ''}`);
    });
    
    console.log('');
  });
  
  console.log('⚠️ Se recomienda eliminar estos logs para limpiar la consola\n');
}

console.log('═══════════════════════════════════════════════════════════\n');

// Exportar resultados para uso programático
export { results, totalLogsFound };
