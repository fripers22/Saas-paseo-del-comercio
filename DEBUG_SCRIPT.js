/**
 * DEBUG_SCRIPT.js
 *
 * Script de depuración para pantallas de carga en Paseo del Comercio.
 *
 * USO:
 * 1. Abre la consola del navegador (F12 o Ctrl+Shift+I)
 * 2. Copia y pega TODO este script
 * 3. Presiona Enter
 * 4. Usa los comandos listados abajo
 *
 * COMANDOS DISPONIBLES:
 * - help()                         - Muestra esta ayuda
 * - inspectLoadingScreen()         - Analiza la pantalla actual
 * - forceBypass()                  - Intenta saltar la pantalla de carga
 * - nuclearBypass()                - Método agresivo para eliminar pantallas
 * - disableAllLoading()            - Desactiva TODAS las pantallas de carga
 * - enableAllLoading()             - Reactiva las pantallas de carga
 * - getLoadingState()              - Obtiene el estado interno
 * - findLoadingElements()          - Busca elementos que parezcan pantallas
 * - hideElement(selector)          - Oculta un elemento específico
 * - showAllHidden()                - Muestra todos los elementos ocultos
 */

(function() {
  'use strict';

  console.log('🔧 Cargando script de depuración para pantallas de carga...');
  console.log('📋 Escribe "help()" para ver comandos disponibles');

  // Store original console methods
  const originalLog = console.log;
  const logs = [];

  console.log = function(...args) {
    const message = args.join(' ');
    logs.push(`[${new Date().toLocaleTimeString()}] ${message}`);
    originalLog.apply(console, args);
  };

  // Helper function to check if element is full screen
  function isFullScreenElement(element) {
    try {
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();

      const isPositioned = style.position === 'fixed' || style.position === 'absolute';
      const coversScreen = rect.width >= window.innerWidth * 0.8 &&
                          rect.height >= window.innerHeight * 0.8;
      const isAtTopLeft = (style.top === '0px' || parseInt(style.top) === 0) &&
                         (style.left === '0px' || parseInt(style.left) === 0);
      const hasHighZIndex = parseInt(style.zIndex) >= 1000 ||
                           ['999', '9999', '99999', '1000', '10000'].includes(style.zIndex);

      return (isPositioned && coversScreen) || (isPositioned && hasHighZIndex) || (coversScreen && isAtTopLeft);
    } catch (error) {
      return false;
    }
  }

  // Helper function to check if element looks like loading screen
  function isLikelyLoadingElement(element) {
    try {
      const style = window.getComputedStyle(element);
      const text = element.textContent || '';
      const className = element.className || '';
      const id = element.id || '';

      // Check class names
      const hasLoadingClass = /loading|Loading|spinner|Spinner|loader|Loader|progress|Progress/i.test(className);

      // Check text content
      const hasLoadingText = /cargando|Cargando|loading|Loading|please wait|Please wait|espera|Espera/i.test(text);

      // Check styles
      const hasLoadingStyles = style.backdropFilter !== 'none' ||
                              style.backgroundColor.includes('rgba') ||
                              style.background.includes('gradient') ||
                              style.display === 'flex' ||
                              style.justifyContent === 'center' ||
                              style.alignItems === 'center';

      // Check z-index
      const hasHighZIndex = parseInt(style.zIndex) >= 1000;

      return hasLoadingClass || hasLoadingText || (hasLoadingStyles && hasHighZIndex);
    } catch (error) {
      return false;
    }
  }

  /**
   * Inspect the current screen for loading elements
   */
  function inspectLoadingScreen() {
    console.log('🔍 Analizando pantalla actual...');

    const analysis = {
      fullScreenElements: [],
      loadingLikeElements: [],
      highZIndexElements: [],
      fixedPositionElements: [],
      hiddenElements: []
    };

    // Check all elements
    const allElements = document.querySelectorAll('*');

    allElements.forEach((element, index) => {
      try {
        if (element.nodeType !== 1) return; // Skip non-element nodes

        const style = window.getComputedStyle(element);
        const tagName = element.tagName.toLowerCase();
        const rect = element.getBoundingClientRect();
        const text = element.textContent?.substring(0, 100) || '';

        const elementInfo = {
          index,
          tagName,
          id: element.id,
          className: element.className,
          zIndex: style.zIndex,
          position: style.position,
          display: style.display,
          opacity: style.opacity,
          visibility: style.visibility,
          width: rect.width,
          height: rect.height,
          top: rect.top,
          left: rect.left,
          textPreview: text,
          element: element
        };

        // Check various criteria
        if (isFullScreenElement(element)) {
          analysis.fullScreenElements.push(elementInfo);
        }

        if (isLikelyLoadingElement(element)) {
          analysis.loadingLikeElements.push(elementInfo);
        }

        if (parseInt(style.zIndex) >= 1000) {
          analysis.highZIndexElements.push(elementInfo);
        }

        if (style.position === 'fixed') {
          analysis.fixedPositionElements.push(elementInfo);
        }

        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
          analysis.hiddenElements.push(elementInfo);
        }

      } catch (error) {
        // Skip errors for specific elements
      }
    });

    // Display results
    console.log('📊 RESULTADOS DEL ANÁLISIS:');
    console.log(`   Elementos a pantalla completa: ${analysis.fullScreenElements.length}`);
    console.log(`   Elementos que parecen carga: ${analysis.loadingLikeElements.length}`);
    console.log(`   Elementos con z-index alto: ${analysis.highZIndexElements.length}`);
    console.log(`   Elementos con posición fija: ${analysis.fixedPositionElements.length}`);
    console.log(`   Elementos ocultos: ${analysis.hiddenElements.length}`);

    // Show details for potential loading elements
    if (analysis.fullScreenElements.length > 0 || analysis.loadingLikeElements.length > 0) {
      console.log('\n🎯 ELEMENTOS SOSPECHOSOS:');

      const suspiciousElements = [...analysis.fullScreenElements, ...analysis.loadingLikeElements]
        .filter((elem, index, self) =>
          self.findIndex(e => e.index === elem.index) === index
        );

      suspiciousElements.forEach((elem, i) => {
        console.log(`\n   ${i + 1}. ${elem.tagName.toUpperCase()}#${elem.id}.${elem.className}`);
        console.log(`      Posición: ${elem.position}, z-index: ${elem.zIndex}`);
        console.log(`      Tamaño: ${Math.round(elem.width)}x${Math.round(elem.height)}px`);
        console.log(`      Display: ${elem.display}, Opacidad: ${elem.opacity}`);
        console.log(`      Texto: "${elem.textPreview}..."`);
        console.log(`      Comando para ocultar: hideElement(${elem.index})`);
      });
    }

    // Check React state if available
    if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
      console.log('\n⚛️ React DevTools detectado');
      try {
        const renderers = window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers;
        console.log(`   Renderers encontrados: ${Object.keys(renderers || {}).length}`);
      } catch (error) {
        console.log('   No se pudo acceder a React state');
      }
    }

    // Check for global loading functions
    if (window.bypassLoadingScreen) {
      console.log('\n✅ Función global bypassLoadingScreen() disponible');
    }

    if (window.getLoadingState) {
      const state = window.getLoadingState();
      console.log(`   Estado actual:`, state);
    }

    return analysis;
  }

  /**
   * Force bypass loading screen
   */
  function forceBypass() {
    console.log('🚀 Forzando bypass de pantalla de carga...');

    let elementsHidden = 0;

    // Try global function first
    if (window.bypassLoadingScreen) {
      console.log('   Usando función global bypassLoadingScreen()');
      window.bypassLoadingScreen();
    }

    // Strategy 1: Hide by common selectors
    const selectors = [
      '[class*="loading"]',
      '[class*="Loading"]',
      '[class*="spinner"]',
      '[class*="Spinner"]',
      '[class*="loader"]',
      '[class*="Loader"]',
      '[style*="z-index: 999"]',
      '[style*="z-index: 9999"]',
      '[style*="z-index: 99999"]',
      'div[style*="backdrop-filter"]',
      'div[style*="background: rgba"]',
      'div[style*="background: linear-gradient"]',
      'div[style*="opacity"]',
      'div[style*="justify-content: center"]',
      'div[style*="align-items: center"]'
    ];

    selectors.forEach(selector => {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
          const style = window.getComputedStyle(element);
          if (isFullScreenElement(element) || isLikelyLoadingElement(element)) {
            element.style.display = 'none';
            element.style.opacity = '0';
            element.style.visibility = 'hidden';
            element.style.pointerEvents = 'none';
            elementsHidden++;
            console.log(`   Ocultado: ${selector}`);
          }
        });
      } catch (error) {
        // Ignore selector errors
      }
    });

    // Strategy 2: Hide all fixed/absolute positioned full-screen elements
    const allElements = document.querySelectorAll('div, section, main, article');
    allElements.forEach(element => {
      try {
        if (isFullScreenElement(element)) {
          const style = window.getComputedStyle(element);
          if (style.display !== 'none' && style.visibility !== 'hidden') {
            element.style.display = 'none';
            element.style.opacity = '0';
            element.style.visibility = 'hidden';
            elementsHidden++;
            console.log(`   Ocultado elemento a pantalla completa`);
          }
        }
      } catch (error) {
        // Ignore element errors
      }
    });

    // Strategy 3: Enable scrolling and interactions
    document.body.style.overflow = 'auto';
    document.body.style.pointerEvents = 'auto';
    document.documentElement.style.overflow = 'auto';

    // Remove any blocking overlays
    const overlays = document.querySelectorAll('body > div');
    overlays.forEach(overlay => {
      const style = window.getComputedStyle(overlay);
      if (style.position === 'fixed' &&
          style.top === '0px' &&
          style.left === '0px' &&
          parseInt(style.zIndex) > 100) {
        overlay.style.pointerEvents = 'none';
        console.log(`   Desbloqueado overlay (z-index: ${style.zIndex})`);
      }
    });

    console.log(`✅ Bypass completado. Elementos ocultos: ${elementsHidden}`);

    if (elementsHidden === 0) {
      console.log('⚠️ No se encontraron elementos para ocultar.');
      console.log('💡 Prueba con nuclearBypass() para un método más agresivo');
    }

    return elementsHidden;
  }

  /**
   * Aggressive bypass method
   */
  function nuclearBypass() {
    console.log('💣 Activando bypass nuclear...');

    let elementsRemoved = 0;

    // Hide EVERYTHING that might be a loading screen
    const allElements = document.querySelectorAll('*');

    allElements.forEach(element => {
      try {
        if (element.nodeType !== 1) return;

        const style = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        const text = element.textContent || '';

        // Very broad criteria
        const isFullScreen = rect.width >= window.innerWidth * 0.7 &&
                            rect.height >= window.innerHeight * 0.7 &&
                            (style.position === 'fixed' || style.position === 'absolute');

        const hasLoadingContent = /cargando|loading|espera|wait|spinner|progress/i.test(text.toLowerCase());
        const hasHighZIndex = parseInt(style.zIndex) >= 100;
        const isCentered = style.display === 'flex' &&
                          style.justifyContent === 'center' &&
                          style.alignItems === 'center';

        if ((isFullScreen && hasHighZIndex) || (hasLoadingContent && isFullScreen) || (isCentered && isFullScreen)) {
          element.style.display = 'none';
          element.style.opacity = '0';
          element.style.visibility = 'hidden';
          element.style.pointerEvents = 'none';
          elementsRemoved++;
        }
      } catch (error) {
        // Ignore all errors
      }
    });

    // Force enable everything
    document.body.style.overflow = 'auto';
    document.body.style.pointerEvents = 'auto';
    document.documentElement.style.overflow = 'auto';

    // Remove all styles that might block
    const styleElement = document.createElement('style');
    styleElement.textContent = `
      * {
        overflow: auto !important;
        pointer-events: auto !important;
      }
      body, html {
        overflow: auto !important;
        height: auto !important;
        position: static !important;
      }
    `;
    document.head.appendChild(styleElement);

    console.log(`💣 Bypass nuclear completado. Elementos eliminados: ${elementsRemoved}`);
    console.log('⚠️ Este método es muy agresivo. Puede afectar otros elementos de la interfaz.');

    return elementsRemoved;
  }

  /**
   * Disable all loading screens
   */
  function disableAllLoading() {
    console.log('🚫 Desactivando TODAS las pantallas de carga...');

    // Try global function first
    if (window.disableAllLoading) {
      window.disableAllLoading();
      console.log('   Usando función global disableAllLoading()');
    }

    // Also force bypass current screens
    forceBypass();

    // Set localStorage flag
    try {
      localStorage.setItem('loadingDebugDisabled', 'true');
      console.log('   Estado guardado en localStorage');
    } catch (error) {
      console.log('   No se pudo guardar en localStorage');
    }

    console.log('✅ Todas las pantallas de carga desactivadas');
    return true;
  }

  /**
   * Enable all loading screens
   */
  function enableAllLoading() {
    console.log('✅ Reactivando todas las pantallas de carga...');

    // Try global function first
    if (window.enableAllLoading) {
      window.enableAllLoading();
      console.log('   Usando función global enableAllLoading()');
    }

    // Remove localStorage flag
    try {
      localStorage.removeItem('loadingDebugDisabled');
      console.log('   Estado eliminado de localStorage');
    } catch (error) {
      console.log('   No se pudo modificar localStorage');
    }

    console.log('✅ Pantallas de carga reactivadas');
    return true;
  }

  /**
   * Get current loading state
   */
  function getLoadingState() {
    console.log('📊 Obteniendo estado del sistema de carga...');

    const state = {
      timestamp: new Date().toISOString(),
      windowState: {},
      localStorageState: {},
      reactState: null,
      domState: {}
    };

    // Check window functions
    state.windowState = {
      hasBypassFunction: !!window.bypassLoadingScreen,
      hasGetStateFunction: !!window.getLoadingState,
      hasDisableFunction: !!window.disableAllLoading,
      hasEnableFunction: !!window.enableAllLoading
    };

    // Check localStorage
    try {
      state.localStorageState = {
        loadingDebugDisabled: localStorage.getItem('loadingDebugDisabled'),
        allKeys: Object.keys(localStorage)
      };
    } catch (error) {
      state.localStorageState = { error: 'No se pudo acceder a localStorage' };
    }

    // Check React state
    if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
      try {
        const renderers = window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers;
        state.reactState = {
          hasDevTools: true,
          rendererCount: Object.keys(renderers || {}).length
        };
      } catch (error) {
        state.reactState = { error: error.message };
      }
    } else {
      state.reactState = { hasDevTools: false };
    }

    // Check DOM state
    const fullScreenCount = document.querySelectorAll('*').length;
    const loadingLikeCount = Array.from(document.querySelectorAll('*')).filter(isLikelyLoadingElement).length;

    state.domState = {
      totalElements: fullScreenCount,
      loadingLikeElements: loadingLikeCount,
      fullScreenElements: Array.from(document.querySelectorAll('*')).filter(isFullScreenElement).length
    };

    console.log('📋 ESTADO DEL SISTEMA:');
    console.log('   Window functions:', state.windowState);
    console.log('   localStorage:', state.localStorageState);
    console.log('   React:', state.reactState);
    console.log('   DOM:', state.domState);

    return state;
  }

  /**
   * Find loading elements in DOM
   */
  function findLoadingElements() {
    console.log('🔍 Buscando elementos de carga en el DOM...');

    const elements = [];
    const allElements = document.querySelectorAll('*');

    allElements.forEach((element, index) => {
      if (isLikelyLoadingElement(element) || isFullScreenElement(element)) {
        const style = window.getComputedStyle(element);
        elements.push({
          index,
          element,
          tagName: element.tagName,
          id: element.id,
          className: element.className,
          zIndex: style.zIndex,
          position: style.position,
          display: style.display,
          isLikelyLoading: isLikelyLoadingElement(element),
          isFullScreen: isFullScreenElement(element)
        });
      }
    });

    console.log(`✅ Encontrados ${elements.length} elementos potenciales`);

    elements.forEach((elem, i) => {
      console.log(`\n   ${i + 1}. ${elem.tagName}#${elem.id}.${elem.className}`);
      console.log(`      z-index: ${elem.zIndex}, position: ${elem.position}`);
      console.log(`      display: ${elem.display}`);
      console.log(`      ¿Parece carga?: ${elem.isLikelyLoading}`);
      console.log(`      ¿Pantalla completa?: ${elem.isFullScreen}`);
      console.log(`      Comando: hideElement(${elem.index})`);
    });

    return elements;
  }

  /**
   * Hide specific element by index
   */
  function hideElement(index) {
    const allElements = document.querySelectorAll('*');

    if (index >= 0 && index < allElements.length) {
      const element = allElements[index];
      const tagName = element.tagName;
      const id = element.id;
      const className = element.className;

      element.style.display = 'none';
      element.style.opacity = '0';
      element.style.visibility = 'hidden';
      element.style.pointerEvents = 'none';

      console.log(`✅ Ocultado elemento ${index}: ${tagName}#${id}.${className}`);
      return true;
    } else {
      console.log(`❌ Índice inválido: ${index}. Use findLoadingElements() primero.`);
      return false;
    }
  }

  /**
   * Show all hidden elements
   */
  function showAllHidden() {
    console.log('👁️ Mostrando todos los elementos ocultos...');

    let elementsShown = 0;
    const allElements = document.querySelectorAll('*');

    allElements.forEach(element => {
      const style = window.getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        element.style.display = '';
        element.style.opacity = '';
        element.style.visibility = '';
        element.style.pointerEvents = '';
        elementsShown++;
      }
    });

    console.log(`✅ Mostrados ${elementsShown} elementos previamente ocultos`);
    return elementsShown;
  }

  /**
   * Show help information
   */
  function help() {
    console.log(`
🆘 AYUDA - SCRIPT DE DEPURACIÓN DE PANTALLAS DE CARGA
=====================================================

PROBLEMA: Estás atascado en una pantalla de carga y el botón "Saltar Carga" no funciona.

PASOS RECOMENDADOS:
1. Ejecuta: inspectLoadingScreen()
   - Analiza la pantalla actual
   - Identifica elementos sospechosos

2. Ejecuta: forceBypass()
   - Intenta saltar la pantalla de carga
   - Usa métodos estándar

3. Si no funciona, prueba: nuclearBypass()
   - Método agresivo que oculta muchos elementos
   - Úsalo solo si forceBypass() falla

4. Para diagnóstico: getLoadingState()
   - Obtiene el estado interno del sistema

5. Para desactivar permanentemente: disableAllLoading()
   - Desactiva TODAS las pantallas de carga

COMANDOS DISPONIBLES:
- help()                         - Muestra esta ayuda
- inspectLoadingScreen()         - Analiza la pantalla actual
- forceBypass()                  - Intenta saltar la pantalla de carga
- nuclearBypass()                - Método agresivo para eliminar pantallas
- disableAllLoading()            - Desactiva TODAS las pantallas de carga
- enableAllLoading()             - Reactiva las pantallas de carga
- getLoadingState()              - Obtiene el estado interno
- findLoadingElements()          - Busca elementos que parezcan pantallas
- hideElement(index)             - Oculta un elemento específico
- showAllHidden()                - Muestra todos los elementos ocultos

CONSEJOS:
• Usa inspectLoadingScreen() primero para entender el problema
• Los índices de elementos se muestran en inspectLoadingScreen()
• Usa hideElement(index) para ocultar elementos específicos
• disableAllLoading() es útil para testing
• nuclearBypass() es la última opción - puede afectar la interfaz

SI NADA FUNCIONA:
1. Toma screenshot de la pantalla
2. Captura todos los logs de consola
3. Ejecuta getLoadingState() y copia el output
4. Comparte esta información para debugging
`);
  }

  // Expose functions globally
  window.debugLoading = {
    help,
    inspectLoadingScreen,
    forceBypass,
    nuclearBypass,
    disableAllLoading,
    enableAllLoading,
    getLoadingState,
    findLoadingElements,
    hideElement,
    showAllHidden,
    isFullScreenElement,
    isLikelyLoadingElement
  };

  // Also expose individual functions for convenience
  window.help = help;
  window.inspectLoadingScreen = inspectLoadingScreen;
  window.forceBypass = forceBypass;
  window.nuclearBypass = nuclearBypass;
  window.disableAllLoading = disableAllLoading;
  window.enableAllLoading = enableAllLoading;
  window.getLoadingState = getLoadingState;
  window.findLoadingElements = findLoadingElements;
  window.hideElement = hideElement;
  window.showAllHidden = showAllHidden;

  console.log('✅ Script de depuración cargado correctamente');
  console.log('📝 Escribe "help()" para ver comandos disponibles');
  console.log('🚀 Comienza con: inspectLoadingScreen()');

  // Auto-run inspect if there's likely a loading screen
  setTimeout(() => {
    const hasLoadingElements = Array.from(document.querySelectorAll('*')).some(isLikelyLoadingElement);
    const hasFullScreenElements = Array.from(document.querySelectorAll('*')).some(isFullScreenElement);

    if (hasLoadingElements || hasFullScreenElements) {
      console.log('⚠️ Se detectaron posibles elementos de carga. Ejecutando auto-inspección...');
      inspectLoadingScreen();
    }
  }, 1000);
})();
