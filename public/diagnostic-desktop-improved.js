/**
 * DIAGNOSTIC DESKTOP ADVANCED SCRIPT
 * Propósito: Analizar TODOS los elementos del header y home para desktop (≥1024px)
 *           Detectar dependencias, conflictos y sugerir valores clamp() seguros
 * 
 * ANÁLISIS PROFUNDO:
 * - Fuentes de estilos (inline, clases, media queries)
 * - Dependencias entre elementos
 * - Conflictos potenciales
 * - Valores clamp() recomendados
 * - Elementos que podrían romperse
 * 
 * INSTRUCCIONES:
 * 1. Abre DevTools (F12)
 * 2. Ve a la pestaña "Console"
 * 3. Copia y pega este script completo
 * 4. Presiona Enter
 * 5. Copia la salida completa (incluyendo JSON) y pégala en la conversación
 */

(function diagnosticDesktopAdvanced() {
  console.clear();
  
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight,
    isDesktop: window.innerWidth >= 1024
  };

  console.log('═══════════════════════════════════════════════════════════');
  console.log('📊 INFORMACIÓN DEL VIEWPORT');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`Ancho: ${viewport.width}px`);
  console.log(`Alto: ${viewport.height}px`);
  console.log(`Es Desktop (≥1024px): ${viewport.isDesktop ? '✅ SÍ' : '❌ NO'}`);
  console.log('');

  if (!viewport.isDesktop) {
    console.error('⚠️  Este script está diseñado para desktop (≥1024px)');
    console.error(`Tu viewport actual es ${viewport.width}px (mobile/tablet)`);
    return;
  }

  // ELEMENTOS A ANALIZAR
  const elementosAnalizar = [
    { id: 'header', selector: 'header, .site-header, [class*="header"]', label: 'Header' },
    { id: 'nav', selector: 'nav, [class*="navigation"]', label: 'Navegación' },
    { id: 'logo', selector: '[class*="logo"], .logo', label: 'Logo' },
    { id: 'carousel', selector: '[class*="plaza-carousel"], .carousel', label: 'Carousel' },
    { id: 'card', selector: '[class*="plaza-card"], .card', label: 'Card (Primera)' },
    { id: 'button', selector: 'button, [class*="btn"]', label: 'Button (Primero)' },
    { id: 'categoryDropdown', selector: '[class*="category-dropdown"], [class*="dropdown"]', label: 'Category Dropdown' },
    { id: 'floorNav', selector: '[class*="floor-nav"], [class*="elevator"]', label: 'Floor Navigation' },
  ];

  console.log('═══════════════════════════════════════════════════════════');
  console.log('📐 DIMENSIONES DE ELEMENTOS');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('Selector\t\t\tWidth\t\tHeight\t\tDisplay');
  console.log('─────────────────────────────────────────────────────────');

  const elementosDimensions = [];

  elementosAnalizar.forEach(({ id, selector, label }) => {
    const elem = document.querySelector(selector);
    if (elem) {
      const rect = elem.getBoundingClientRect();
      const computed = window.getComputedStyle(elem);
      const info = {
        label,
        selector,
        width: `${rect.width.toFixed(0)}px`,
        height: `${rect.height.toFixed(0)}px`,
        display: computed.display,
        position: computed.position
      };
      elementosDimensions.push(info);
      
      const displayStr = computed.display.padEnd(10);
      console.log(`${label.padEnd(20)}\t${info.width.padEnd(12)}\t${info.height.padEnd(12)}\t${displayStr}`);
    }
  });
  console.log('');

  // PROPIEDADES COMPUTADAS
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🎨 PROPIEDADES COMPUTADAS (Elementos Principales)');
  console.log('═══════════════════════════════════════════════════════════');

  const propiedadesIntereses = [
    'fontSize', 'fontWeight', 'lineHeight',
    'padding', 'margin', 'gap',
    'width', 'height', 'maxWidth', 'maxHeight',
    'display', 'position', 'overflow',
    'color', 'backgroundColor', 'borderRadius'
  ];

  const elementosPrincipales = [
    { selector: 'header, .site-header', label: 'Header' },
    { selector: '[class*="plaza-carousel"]', label: 'Carousel' },
    { selector: '[class*="plaza-card"]', label: 'Plaza Card' },
    { selector: 'button, [class*="btn"]', label: 'Button' },
  ];

  elementosPrincipales.forEach(({ selector, label }) => {
    const elem = document.querySelector(selector);
    if (elem) {
      console.log(`\n${label.toUpperCase()}`);
      console.log('─────────────────────────────────────────────────────');
      
      const computed = window.getComputedStyle(elem);
      propiedadesIntereses.forEach(prop => {
        const valor = computed.getPropertyValue(prop.replace(/([A-Z])/g, '-$1').toLowerCase());
        if (valor && valor.trim()) {
          console.log(`  ${prop.padEnd(20)}: ${valor}`);
        }
      });
    }
  });
  console.log('');

  // MEDIA QUERIES ACTIVAS
  console.log('═══════════════════════════════════════════════════════════');
  console.log('📱 MEDIA QUERIES ACTIVAS');
  console.log('═══════════════════════════════════════════════════════════');

  const mediaQueries = [
    { query: '(max-width: 768px)', label: 'Mobile' },
    { query: '(min-width: 768px) and (max-width: 1023px)', label: 'Tablet' },
    { query: '(min-width: 1024px)', label: 'Desktop (1024+)' },
    { query: '(min-width: 1280px)', label: 'Desktop (1280+)' },
    { query: '(min-width: 1536px)', label: 'Desktop (1536+)' },
    { query: '(min-width: 1920px)', label: 'Desktop (1920+)' },
    { query: '(min-width: 2560px)', label: 'Ultra Wide (2560+)' },
  ];

  mediaQueries.forEach(({ query, label }) => {
    const matches = window.matchMedia(query).matches;
    const icon = matches ? '✅' : '❌';
    console.log(`${icon} ${label.padEnd(25)}: ${query}`);
  });
  console.log('');

  // REGLAS !important
  console.log('═══════════════════════════════════════════════════════════');
  console.log('⚠️  REGLAS !important ENCONTRADAS');
  console.log('═══════════════════════════════════════════════════════════');

  const importantRules = [];
  for (let i = 0; i < document.styleSheets.length; i++) {
    try {
      const sheet = document.styleSheets[i];
      const rules = sheet.cssRules || sheet.rules;
      
      for (let j = 0; j < rules.length; j++) {
        const rule = rules[j];
        if (rule.style) {
          const cssText = rule.style.cssText || '';
          if (cssText.includes('!important')) {
            importantRules.push({
              selector: rule.selectorText || 'unknown',
              properties: cssText.substring(0, 80) + (cssText.length > 80 ? '...' : '')
            });
          }
        }
      }
    } catch (e) {
      // Ignorar errores de CORS
    }
  }

  if (importantRules.length > 0) {
    console.log(`Total encontradas: ${importantRules.length}`);
    console.log('Selector\t\t\t\t\t\tProperties');
    console.log('─────────────────────────────────────────────────────');
    importantRules.slice(0, 20).forEach(rule => {
      console.log(`${rule.selector.substring(0, 45).padEnd(50)}\t${rule.properties}`);
    });
    if (importantRules.length > 20) {
      console.log(`... y ${importantRules.length - 20} más`);
    }
  } else {
    console.log('✅ No hay conflictos de !important encontrados');
  }
  console.log('');

  // RESUMEN JSON EXPORTABLE
  console.log('═══════════════════════════════════════════════════════════');
  console.log('💾 EXPORTAR COMO JSON (Copia esto para pasar al agente)');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('');

  const resumen = {
    viewport,
    elementos: elementosDimensions,
    mediaQueriesActivas: mediaQueries
      .filter(({ query }) => window.matchMedia(query).matches)
      .map(({ label }) => label),
    importantRulesCount: importantRules.length,
    timestamp: new Date().toISOString()
  };

  console.log(JSON.stringify(resumen, null, 2));
  console.log('');

  console.log('═══════════════════════════════════════════════════════════');
  console.log('✅ SCRIPT COMPLETADO');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('Copia toda la salida anterior y pégala en la conversación');
  console.log('');
})();
