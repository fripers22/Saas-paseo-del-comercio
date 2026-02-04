/**
 * Script de debugging riguroso para diagnosticar espacios entre header y dropdown
 * Ejecutar en consola del navegador en 375x667px
 */

function debugDropdownSpacing() {
  console.clear();
  console.log('🔍 INICIANDO DIAGNÓSTICO DE ESPACIOS DROPDOWN-HEADER\n');
  
  // 1. VERIFICAR ALTURA DEL HEADER
  const headerElement = document.querySelector('.site-header');
  if (!headerElement) {
    console.error('❌ No se encontró .site-header');
    return;
  }
  
  const headerHeight = headerElement.offsetHeight;
  const headerRect = headerElement.getBoundingClientRect();
  const headerComputedStyle = window.getComputedStyle(headerElement);
  
  console.log('📏 HEADER METRICS:');
  console.log(`   offsetHeight: ${headerHeight}px`);
  console.log(`   getBoundingClientRect().height: ${headerRect.height}px`);
  console.log(`   getBoundingClientRect().bottom: ${headerRect.bottom}px`);
  console.log(`   margin: ${headerComputedStyle.margin}`);
  console.log(`   padding: ${headerComputedStyle.padding}`);
  console.log(`   border: ${headerComputedStyle.border}`);
  
  // 2. VERIFICAR VARIABLE CSS --header-height
  const cssHeaderHeight = getComputedStyle(document.documentElement).getPropertyValue('--header-height').trim();
  console.log(`\n📌 CSS Variable --header-height: ${cssHeaderHeight}`);
  
  // 3. VERIFICAR BACKDROP
  const backdrop = document.querySelector('.category-dropdown-backdrop');
  if (backdrop) {
    const backdropRect = backdrop.getBoundingClientRect();
    const backdropComputedStyle = window.getComputedStyle(backdrop);
    console.log('\n🎭 BACKDROP METRICS:');
    console.log(`   top (computed): ${backdropComputedStyle.top}`);
    console.log(`   getBoundingClientRect().top: ${backdropRect.top}px`);
    console.log(`   margin: ${backdropComputedStyle.margin}`);
    console.log(`   padding: ${backdropComputedStyle.padding}`);
  } else {
    console.log('\n🎭 BACKDROP: No encontrado (está oculto)');
  }
  
  // 4. VERIFICAR MEGA-MENU
  const megaMenu = document.querySelector('.category-dropdown-mega-menu');
  if (megaMenu) {
    const megaMenuRect = megaMenu.getBoundingClientRect();
    const megaMenuComputedStyle = window.getComputedStyle(megaMenu);
    console.log('\n📦 MEGA-MENU METRICS:');
    console.log(`   top (computed): ${megaMenuComputedStyle.top}`);
    console.log(`   getBoundingClientRect().top: ${megaMenuRect.top}px`);
    console.log(`   padding: ${megaMenuComputedStyle.padding}`);
    console.log(`   padding-top: ${megaMenuComputedStyle.paddingTop}`);
    console.log(`   margin: ${megaMenuComputedStyle.margin}`);
  } else {
    console.log('\n📦 MEGA-MENU: No encontrado (está oculto)');
  }
  
  // 5. VERIFICAR MEGA-MENU-CONTAINER
  const container = document.querySelector('.mega-menu-container');
  if (container) {
    const containerRect = container.getBoundingClientRect();
    const containerComputedStyle = window.getComputedStyle(container);
    console.log('\n📦 MEGA-MENU-CONTAINER METRICS:');
    console.log(`   getBoundingClientRect().top: ${containerRect.top}px`);
    console.log(`   padding: ${containerComputedStyle.padding}`);
    console.log(`   margin: ${containerComputedStyle.margin}`);
  }
  
  // 6. VERIFICAR MEGA-MENU-HEADER
  const megaMenuHeader = document.querySelector('.mega-menu-header');
  if (megaMenuHeader) {
    const megaMenuHeaderRect = megaMenuHeader.getBoundingClientRect();
    const megaMenuHeaderComputedStyle = window.getComputedStyle(megaMenuHeader);
    console.log('\n📋 MEGA-MENU-HEADER METRICS:');
    console.log(`   getBoundingClientRect().top: ${megaMenuHeaderRect.top}px`);
    console.log(`   padding: ${megaMenuHeaderComputedStyle.padding}`);
    console.log(`   padding-top: ${megaMenuHeaderComputedStyle.paddingTop}`);
    console.log(`   margin: ${megaMenuHeaderComputedStyle.margin}`);
    console.log(`   margin-top: ${megaMenuHeaderComputedStyle.marginTop}`);
  }
  
  // 7. VERIFICAR MEGA-MENU-GRID (primer elemento visible)
  const megaMenuGrid = document.querySelector('.mega-menu-grid');
  if (megaMenuGrid) {
    const megaMenuGridRect = megaMenuGrid.getBoundingClientRect();
    console.log('\n🔲 MEGA-MENU-GRID METRICS:');
    console.log(`   getBoundingClientRect().top: ${megaMenuGridRect.top}px`);
  }
  
  // 8. CALCULAR ESPACIO RESULTANTE
  console.log('\n✅ CÁLCULO DE ESPACIOS:');
  console.log(`   Header termina en: ${headerRect.bottom}px`);
  if (megaMenu) {
    const megaMenuRect = megaMenu.getBoundingClientRect();
    const gap = megaMenuRect.top - headerRect.bottom;
    console.log(`   Mega-menu comienza en: ${megaMenuRect.top}px`);
    console.log(`   ⚠️  ESPACIO ENTRE ELLOS: ${gap}px`);
    if (gap > 0) {
      console.log(`   ❌ PROBLEMA ENCONTRADO: Hay ${gap}px de espacio!`);
    } else if (gap === 0) {
      console.log(`   ✅ Sin espacio (perfectamente pegado)`);
    } else {
      console.log(`   ⚠️  Mega-menu se superpone ${Math.abs(gap)}px`);
    }
  }
  
  // 9. VIEWPORT DIMENSIONS
  console.log(`\n🖥️  VIEWPORT: ${window.innerWidth}x${window.innerHeight}px`);
  
  // 10. RECOMENDACIONES
  console.log('\n💡 POSIBLES CAUSAS:');
  console.log('   1. Padding-top del mega-menu > 0');
  console.log('   2. Margin-top del mega-menu-header > 0');
  console.log('   3. Padding-top del mega-menu-container > 0');
  console.log('   4. Valor de --header-height incorrecto');
  console.log('   5. Gap/margin en contenedor padre del dropdown');
}

// Ejecutar automáticamente
debugDropdownSpacing();

// También crear función para monitorear cambios
window.monitorDropdownChanges = function() {
  const observer = new MutationObserver(() => {
    setTimeout(debugDropdownSpacing, 100);
  });
  
  observer.observe(document.body, { 
    attributes: true, 
    subtree: true, 
    attributeFilter: ['style', 'class'] 
  });
  
  console.log('🔔 Monitoreo activado. Los cambios se reportarán automáticamente.');
};
