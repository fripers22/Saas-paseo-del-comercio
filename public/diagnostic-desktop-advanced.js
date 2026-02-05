/**
 * DIAGNOSTIC DESKTOP ADVANCED SCRIPT
 * Propósito: Analizar TODOS los elementos del header y home para desktop (≥1024px)
 *           Detectar dependencias, conflictos y sugerir valores clamp() seguros
 * 
 * ANÁLISIS PROFUNDO:
 * - Fuentes de estilos (inline, clases, media queries)
 * - Dependencias entre elementos
 * - Conflictos potenciales (!important, cascada, herencia)
 * - Valores clamp() recomendados con cálculos específicos
 * - Elementos que podrían romperse si se cambia sin cuidado
 * 
 * INSTRUCCIONES:
 * 1. Abre DevTools (F12)
 * 2. Ve a la pestaña "Console"
 * 3. Copia y pega este script completo
 * 4. Presiona Enter
 * 5. Copia la salida completa (incluyendo todas las tablas y JSON)
 * 6. Pégala en la conversación
 */

(function diagnosticDesktopAdvanced() {
  console.clear();
  
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight,
    isDesktop: window.innerWidth >= 1024
  };

  // ELEMENTOS A ESCANEAR - Header y Home
  const elementosEscanear = [
    // HEADER
    { 
      id: 'site-header', 
      selector: '.site-header, header', 
      label: 'Site Header',
      categoria: 'HEADER',
      importancia: 'CRÍTICA'
    },
    {
      id: 'header-logo',
      selector: '[class*="logo"], .logo, .site-header a:first-child',
      label: 'Header Logo',
      categoria: 'HEADER',
      importancia: 'ALTA'
    },
    {
      id: 'header-nav',
      selector: 'nav, [class*="navigation"], [class*="nav"]',
      label: 'Header Navigation',
      categoria: 'HEADER',
      importancia: 'ALTA'
    },
    {
      id: 'category-dropdown',
      selector: '[class*="category-dropdown"]',
      label: 'Category Dropdown',
      categoria: 'HEADER',
      importancia: 'MEDIA'
    },
    {
      id: 'user-button',
      selector: '[class*="user-button"], .cl-userButton',
      label: 'User Button (Clerk)',
      categoria: 'HEADER',
      importancia: 'MEDIA'
    },
    {
      id: 'search-bar',
      selector: '[class*="search"], [class*="Search"]',
      label: 'Search Bar',
      categoria: 'HEADER',
      importancia: 'MEDIA'
    },
    
    // HOME - CAROUSEL
    {
      id: 'carousel-wrapper',
      selector: '[class*="plaza-carousel-wrapper"], .carousel-wrapper',
      label: 'Plaza Carousel Wrapper',
      categoria: 'HOME-CAROUSEL',
      importancia: 'CRÍTICA'
    },
    {
      id: 'carousel-container',
      selector: '[class*="plaza-carousel"], .carousel',
      label: 'Plaza Carousel Container',
      categoria: 'HOME-CAROUSEL',
      importancia: 'CRÍTICA'
    },
    {
      id: 'carousel-item',
      selector: '[class*="plaza-carousel-item"], .carousel-item',
      label: 'Carousel Item',
      categoria: 'HOME-CAROUSEL',
      importancia: 'ALTA'
    },
    
    // HOME - CARDS
    {
      id: 'plaza-card',
      selector: '[class*="plaza-card"], .card',
      label: 'Plaza Card',
      categoria: 'HOME-CARDS',
      importancia: 'CRÍTICA'
    },
    {
      id: 'card-title',
      selector: '[class*="plaza-card-title"], .card-title',
      label: 'Card Title',
      categoria: 'HOME-CARDS',
      importancia: 'ALTA'
    },
    {
      id: 'card-description',
      selector: '[class*="plaza-card-description"], .card-description, .card p',
      label: 'Card Description',
      categoria: 'HOME-CARDS',
      importancia: 'MEDIA'
    },
    {
      id: 'card-image',
      selector: '[class*="plaza-card-image"], .card img, .card-image',
      label: 'Card Image',
      categoria: 'HOME-CARDS',
      importancia: 'ALTA'
    },
    
    // HOME - FLOOR NAV
    {
      id: 'floor-nav-button',
      selector: '[class*="floor-nav"], [class*="elevator"], .floorNavBtn',
      label: 'Floor Navigation Button',
      categoria: 'HOME-NAV',
      importancia: 'ALTA'
    },
    {
      id: 'home-wrapper',
      selector: '[class*="home-page"], .home-page, main',
      label: 'Home Page Wrapper',
      categoria: 'HOME',
      importancia: 'CRÍTICA'
    }
  ];

  // ═══════════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('🔍 ANÁLISIS PROFUNDO: HEADER + HOME (Desktop ≥1024px)');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log(`Timestamp: ${new Date().toISOString()}`);
  console.log(`Viewport: ${window.innerWidth}x${window.innerHeight}`);
  console.log(`Es Desktop: ${window.innerWidth >= 1024 ? '✅ SÍ' : '❌ NO'}`);
  console.log('');

  if (window.innerWidth < 1024) {
    console.error('⚠️ Este script está diseñado para desktop (≥1024px)');
    console.error(`Tu viewport actual es ${window.innerWidth}px`);
    return;
  }

  // FUNCIÓN: Analizar fuente de estilos de un elemento
  function analizarFuentesEstilo(elem) {
    const sources = {
      inline: {},
      clases: [],
      mediaQueries: [],
      hasImportant: false
    };

    if (!elem) return sources;

    // Inline styles
    if (elem.style.cssText) {
      const props = elem.style.cssText.split(';');
      props.forEach(prop => {
        if (prop.trim()) {
          const [key, val] = prop.split(':');
          sources.inline[key.trim()] = val.trim();
          if (val.includes('!important')) sources.hasImportant = true;
        }
      });
    }

    // Clases aplicadas
    if (elem.className) {
      sources.clases = elem.className.split(' ').filter(c => c);
    }

    // Detectar media queries en stylesheets
    for (let i = 0; i < document.styleSheets.length; i++) {
      try {
        const sheet = document.styleSheets[i];
        const rules = sheet.cssRules || sheet.rules;
        
        for (let j = 0; j < rules.length; j++) {
          const rule = rules[j];
          
          // Media queries
          if (rule.media) {
            const mediaText = rule.media.mediaText;
            if (mediaText.includes('1024') || mediaText.includes('1280') || 
                mediaText.includes('1536') || mediaText.includes('1920') ||
                mediaText.includes('min-width')) {
              sources.mediaQueries.push({
                query: mediaText,
                applies: window.matchMedia(mediaText).matches
              });
            }
          }
        }
      } catch (e) {
        // Ignorar errores de CORS
      }
    }

    return sources;
  }

  // ═══════════════════════════════════════════════════════════════════
  // TABLA 1: Dimensiones y Propiedades Básicas
  // ═══════════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('📐 TABLA 1: DIMENSIONES Y PROPIEDADES COMPUTADAS');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('');

  const tablaDimensiones = [];

  elementosEscanear.forEach(({ id, selector, label, categoria, importancia }) => {
    const elem = document.querySelector(selector);
    
    if (elem) {
      const rect = elem.getBoundingClientRect();
      const computed = window.getComputedStyle(elem);
      const sources = analizarFuentesEstilo(elem);

      tablaDimensiones.push({
        'Elemento': label,
        'Categoría': categoria,
        'Ancho': `${rect.width.toFixed(0)}px`,
        'Alto': `${rect.height.toFixed(0)}px`,
        'fontSize': computed.fontSize,
        'padding': computed.padding,
        'margin': computed.margin,
        'gap': computed.gap || 'N/A',
        'display': computed.display,
        'position': computed.position,
        'Inline Styles': Object.keys(sources.inline).length > 0 ? '⚠️ SÍ' : 'NO',
        'Clases': sources.clases.length,
        '!important': sources.hasImportant ? '⚠️ SÍ' : 'NO',
        'Media Queries': sources.mediaQueries.length
      });
    }
  });

  console.table(tablaDimensiones);
  console.log('');

  // ═══════════════════════════════════════════════════════════════════
  // TABLA 2: Análisis de Dependencias
  // ═══════════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('🔗 TABLA 2: DEPENDENCIAS Y CONFLICTOS POTENCIALES');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('');

  const tablaDependencias = [];

  elementosEscanear.forEach(({ id, selector, label, categoria, importancia }) => {
    const elem = document.querySelector(selector);
    
    if (elem) {
      const computed = window.getComputedStyle(elem);
      const sources = analizarFuentesEstilo(elem);
      
      let riesgo = '✅ BAJO';
      let razon = 'Estilo estándar';
      
      // Detectar riesgos
      if (sources.hasImportant && computed.width !== 'auto') {
        riesgo = '🔴 ALTO';
        razon = '!important en width/height - puede romper clamp()';
      } else if (Object.keys(sources.inline).length > 3) {
        riesgo = '🟡 MEDIO';
        razon = 'Muchos inline styles - verificar antes de cambiar';
      } else if (sources.mediaQueries.length > 5) {
        riesgo = '🟡 MEDIO';
        razon = 'Muchas media queries - posible cascada de estilos';
      }

      tablaDependencias.push({
        'Elemento': label,
        'Importancia': importancia,
        'Riesgo': riesgo,
        'Razón': razon,
        'Fuentes': sources.clases.length > 0 ? `${sources.clases.length} clases` : 'Inline/CSS',
        'Acción Recomendada': riesgo === '🔴 ALTO' ? 'Revisar antes' : 'Seguro cambiar'
      });
    }
  });

  console.table(tablaDependencias);
  console.log('');

  // ═══════════════════════════════════════════════════════════════════
  // TABLA 3: Sugerencias de clamp()
  // ═══════════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('📊 TABLA 3: VALORES CLAMP() SUGERIDOS POR ELEMENTO');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('');

  const tablaClamp = [];

  elementosEscanear.forEach(({ id, selector, label, categoria }) => {
    const elem = document.querySelector(selector);
    
    if (elem) {
      const rect = elem.getBoundingClientRect();
      const computed = window.getComputedStyle(elem);
      
      // Calcular valores sugeridos basados en viewport actual
      const width = rect.width;
      const height = rect.height;
      const fontSize = parseFloat(computed.fontSize);
      
      let sugWidth = '';
      let sugHeight = '';
      let sugFontSize = '';
      
      // Width suggestion
      if (width > 50) {
        const min = Math.max(50, width * 0.75);
        const max = width * 1.5;
        const preferred = `min(${(width / 8).toFixed(1)}vw, ${(width / 10).toFixed(1)}vh)`;
        sugWidth = `clamp(${min.toFixed(0)}px, ${preferred}, ${max.toFixed(0)}px)`;
      }
      
      // Height suggestion
      if (height > 20) {
        const min = Math.max(20, height * 0.8);
        const max = height * 1.4;
        const preferred = `min(${(height / 8).toFixed(1)}vh, ${(height / 10).toFixed(1)}vw)`;
        sugHeight = `clamp(${min.toFixed(0)}px, ${preferred}, ${max.toFixed(0)}px)`;
      }
      
      // Font size suggestion
      if (fontSize > 10 && categoria === 'HEADER') {
        const min = Math.max(10, fontSize * 0.8);
        const max = fontSize * 1.3;
        const preferred = `${(fontSize / 16).toFixed(2)}vw`;
        sugFontSize = `clamp(${min.toFixed(0)}px, ${preferred}, ${max.toFixed(0)}px)`;
      }

      if (sugWidth) {
        tablaClamp.push({
          'Elemento': label,
          'Propiedad': 'width',
          'Actual': `${width.toFixed(0)}px`,
          'clamp() Sugerido': sugWidth,
          'Aplica a': categoria,
          'Prioridad': 'CRÍTICA'
        });
      }
      
      if (sugHeight) {
        tablaClamp.push({
          'Elemento': label,
          'Propiedad': 'height',
          'Actual': `${height.toFixed(0)}px`,
          'clamp() Sugerido': sugHeight,
          'Aplica a': categoria,
          'Prioridad': 'ALTA'
        });
      }
      
      if (sugFontSize) {
        tablaClamp.push({
          'Elemento': label,
          'Propiedad': 'font-size',
          'Actual': `${fontSize.toFixed(0)}px`,
          'clamp() Sugerido': sugFontSize,
          'Aplica a': categoria,
          'Prioridad': 'MEDIA'
        });
      }
    }
  });

  console.table(tablaClamp);
  console.log('');

  // ═══════════════════════════════════════════════════════════════════
  // TABLA 4: Media Queries Activas
  // ═══════════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('📱 TABLA 4: MEDIA QUERIES ACTIVAS EN ESTE VIEWPORT');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('');

  const mediaQueries = [
    { query: '(max-width: 768px)', label: 'Mobile' },
    { query: '(min-width: 768px) and (max-width: 1023px)', label: 'Tablet' },
    { query: '(min-width: 1024px)', label: 'Desktop 1024px' },
    { query: '(min-width: 1280px)', label: 'Desktop 1280px' },
    { query: '(min-width: 1366px)', label: 'Desktop 1366px' },
    { query: '(min-width: 1440px)', label: 'Desktop 1440px' },
    { query: '(min-width: 1536px)', label: 'Desktop 1536px' },
    { query: '(min-width: 1920px)', label: 'Desktop 1920px (FHD)' },
    { query: '(min-width: 2560px)', label: 'Desktop 2560px (4K)' },
  ];

  const tablaMediaQueries = [];
  mediaQueries.forEach(({ query, label }) => {
    const matches = window.matchMedia(query).matches;
    tablaMediaQueries.push({
      'Breakpoint': label,
      'Media Query': query,
      'Activo': matches ? '✅ SÍ' : '❌ NO'
    });
  });

  console.table(tablaMediaQueries);
  console.log('');

  // ═══════════════════════════════════════════════════════════════════
  // TABLA 5: !important Conflicts
  // ═══════════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('⚠️  TABLA 5: REGLAS !important QUE PODRÍAN CAUSAR CONFLICTOS');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('');

  const importantRules = [];
  for (let i = 0; i < document.styleSheets.length; i++) {
    try {
      const sheet = document.styleSheets[i];
      const rules = sheet.cssRules || sheet.rules;
      
      for (let j = 0; j < rules.length; j++) {
        const rule = rules[j];
        if (rule.style && rule.style.cssText.includes('!important')) {
          const cssText = rule.style.cssText.substring(0, 120);
          
          // Filtrar solo reglas relevantes a tamaños
          if (cssText.includes('width') || cssText.includes('height') || 
              cssText.includes('padding') || cssText.includes('margin') ||
              cssText.includes('font-size') || cssText.includes('position')) {
            importantRules.push({
              'Selector': (rule.selectorText || 'unknown').substring(0, 60),
              'Propiedad': cssText,
              'Riesgo': '🔴 Puede bloquear clamp()',
              'Acción': 'Considerar remover !important'
            });
          }
        }
      }
    } catch (e) {
      // Ignorar errores de CORS
    }
  }

  if (importantRules.length > 0) {
    console.table(importantRules.slice(0, 15));
    if (importantRules.length > 15) {
      console.log(`... y ${importantRules.length - 15} más`);
    }
  } else {
    console.log('✅ No hay conflictos de !important en propiedades de tamaño');
  }
  console.log('');

  // ═══════════════════════════════════════════════════════════════════
  // EXPORTAR COMO JSON COMPLETO
  // ═══════════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('💾 JSON EXPORTABLE (Copia esto para pasar a Copilot)');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('');

  const resumenCompleto = {
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      isDesktop: window.innerWidth >= 1024
    },
    elementos: tablaDimensiones,
    dependencias: tablaDependencias,
    clampSugeridos: tablaClamp,
    mediaQueriesActivas: tablaMediaQueries.filter(m => m['Activo'] === '✅ SÍ').map(m => m['Breakpoint']),
    importantRulesCount: importantRules.length,
    timestamp: new Date().toISOString(),
    instrucciones: {
      paso1: 'Revisar tabla DEPENDENCIAS - identificar elementos con riesgo 🔴 ALTO',
      paso2: 'Para elementos CRÍTICOS, aplicar clamp() primero (Header)',
      paso3: 'Verificar que HEADER se adapta correctamente a todos los viewports',
      paso4: 'Luego aplicar a HOME elementos (carousel, cards) en orden',
      paso5: 'Validar en múltiples viewports después de cada fase',
      paso6: 'NO cambiar inline styles - usar clases CSS o media queries'
    }
  };

  console.log(JSON.stringify(resumenCompleto, null, 2));
  console.log('');

  // ═══════════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('✅ SCRIPT COMPLETADO');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('');
  console.log('📋 PRÓXIMOS PASOS:');
  console.log('1. Copia TODAS las tablas (1-5 arriba)');
  console.log('2. Copia el JSON EXPORTABLE (abajo)');
  console.log('3. Pégalo completo en la conversación');
  console.log('4. Copilot analizará y creará plan fase-a-fase SEGURO');
  console.log('5. Copilot aplicará cambios sin romper nada');
  console.log('');
  console.log('⚠️  IMPORTANTE: No cambie nada hasta que Copilot apruebe');
  console.log('═══════════════════════════════════════════════════════════════════');
})();
