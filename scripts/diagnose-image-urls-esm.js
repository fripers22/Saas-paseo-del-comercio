/**
 * DiagnÃ³stico: Inspecciona quÃ© URLs devuelve el API en las respuestas
 * Ejecutar: node scripts/diagnose-image-urls.js
 */

import fs from 'fs';
import path from 'path';

const API_RESPONSES_DIR = './__tests__/api/responses';
const AUDIT_JSON = './audit-utf8.json';

console.log('\nðŸ“Š DIAGNÃ“STICO: Dominios de URL en respuestas API\n');

// Intentar leer archivo de auditorÃ­a
if (fs.existsSync(AUDIT_JSON)) {
  try {
    const audit = JSON.parse(fs.readFileSync(AUDIT_JSON, 'utf-8'));
    
    const urlsByDomain = {};
    
    // Extraer todas las URLs
    const extractUrls = (obj, depth = 0) => {
      if (depth > 10) return;
      
      if (typeof obj === 'string' && obj.match(/^https?:\/\//)) {
        try {
          const url = new URL(obj);
          const domain = url.hostname;
          if (!urlsByDomain[domain]) {
            urlsByDomain[domain] = { count: 0, examples: [] };
          }
          urlsByDomain[domain].count++;
          if (urlsByDomain[domain].examples.length < 2) {
            urlsByDomain[domain].examples.push(obj.substring(0, 80));
          }
        } catch {}
      } else if (typeof obj === 'object' && obj !== null) {
        for (const val of Object.values(obj)) {
          extractUrls(val, depth + 1);
        }
      }
    };
    
    extractUrls(audit);
    
    console.log('URLs por dominio:');
    console.log('================\n');
    
    Object.entries(urlsByDomain)
      .sort((a, b) => b[1].count - a[1].count)
      .forEach(([domain, data]) => {
        const isR2 = domain.includes('paseodelcomercio') || domain.includes('r2.dev');
        const isLegacy = domain.includes('contabostorage') || domain.includes('smile');
        const isTransform = domain.includes('images.paseodelcomercio');
        
        let type = 'OTRO';
        if (isR2) type = isTransform ? 'âœ… TRANSFORM' : 'âš™ï¸ R2 BUCKET';
        if (isLegacy) type = 'âŒ LEGACY';
        
        console.log(`${type} | ${domain} (${data.count})`);
        data.examples.forEach(ex => console.log(`        â””â”€ ${ex}...`));
        console.log('');
      });
      
    const r2Count = Object.values(urlsByDomain)
      .filter(d => Object.keys(urlsByDomain).find(domain => d === urlsByDomain[domain])?.includes('paseodelcomercio'))
      .reduce((sum, d) => sum + d.count, 0);
    
    const legacyCount = Object.values(urlsByDomain)
      .filter(d => Object.keys(urlsByDomain).find(domain => 
        (domain.includes('contabostorage') || domain.includes('smile')) && d === urlsByDomain[domain]
      ))
      .reduce((sum, d) => sum + d.count, 0);
      
    console.log('\nðŸ“ˆ RESUMEN:');
    console.log(`  R2/Transform URLs:  ${r2Count}`);
    console.log(`  Legacy URLs:        ${legacyCount}`);
    console.log(`  Otros:              ${Object.values(urlsByDomain).reduce((s, d) => s + d.count, 0) - r2Count - legacyCount}`);
    
    if (legacyCount > 0) {
      console.log('\nâš ï¸  ALERTA: Hay URLs legacy en las respuestas.');
      console.log('   Sprint 3 estÃ¡ INCOMPLETO â€” los datos del API no han sido migrados a R2.');
    }
  } catch (e) {
    console.error('Error leyendo audit:', e.message);
  }
} else {
  console.log('âŒ No encontrÃ© audit-utf8.json');
  console.log('   Ejecuta primero: npm run storage:audit');
}

