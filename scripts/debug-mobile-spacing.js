// Script de depuración para espaciamiento en vista móvil
// Ejecutar en la consola del navegador en la página de categorías

(function debugMobileSpacing() {
  console.log('🔍 INICIANDO DEPURACIÓN DE ESPACIAMIENTO MÓVIL');
  console.log('================================================\n');

  // Verificar si estamos en vista móvil
  const isMobile = window.innerWidth <= 640;
  console.log(`📱 Ancho de ventana: ${window.innerWidth}px`);
  console.log(`📱 ¿Vista móvil? ${isMobile ? 'SÍ' : 'NO'}\n`);

  // Obtener elementos
  const gridSection = document.querySelector('.products-grid-section');
  const gridContainer = document.querySelector('.products-grid-container');
  const grid = document.querySelector('.products-grid');
  const cards = document.querySelectorAll('.product-card');

  if (!grid) {
    console.error('❌ No se encontró el grid de productos');
    return;
  }

  console.log(`📦 Total de tarjetas encontradas: ${cards.length}\n`);

  // Analizar grid section
  if (gridSection) {
    const sectionStyles = window.getComputedStyle(gridSection);
    console.log('🔴 PRODUCTS-GRID-SECTION:');
    console.log(`   padding: ${sectionStyles.padding}`);
    console.log(`   margin: ${sectionStyles.margin}`);
    console.log(`   box-sizing: ${sectionStyles.boxSizing}\n`);
  }

  // Analizar grid container
  if (gridContainer) {
    const containerStyles = window.getComputedStyle(gridContainer);
    console.log('🔵 PRODUCTS-GRID-CONTAINER:');
    console.log(`   padding: ${containerStyles.padding}`);
    console.log(`   margin: ${containerStyles.margin}`);
    console.log(`   box-sizing: ${containerStyles.boxSizing}\n`);
  }

  // Analizar grid
  const gridStyles = window.getComputedStyle(grid);
  console.log('🟡 PRODUCTS-GRID (Grid Container):');
  console.log(`   display: ${gridStyles.display}`);
  console.log(`   grid-template-columns: ${gridStyles.gridTemplateColumns}`);
  console.log(`   gap: ${gridStyles.gap}`);
  console.log(`   column-gap: ${gridStyles.columnGap}`);
  console.log(`   row-gap: ${gridStyles.rowGap}`);
  console.log(`   padding: ${gridStyles.padding}`);
  console.log(`   margin: ${gridStyles.margin}`);
  console.log(`   box-sizing: ${gridStyles.boxSizing}\n`);

  // Analizar cada tarjeta
  console.log('🟢 PRODUCT-CARDS (Primeras 4 tarjetas):');
  cards.forEach((card, index) => {
    if (index < 4) {
      const cardStyles = window.getComputedStyle(card);
      const rect = card.getBoundingClientRect();
      
      console.log(`\n   Tarjeta ${index + 1}:`);
      console.log(`   - margin: ${cardStyles.margin}`);
      console.log(`   - padding: ${cardStyles.padding}`);
      console.log(`   - box-shadow: ${cardStyles.boxShadow}`);
      console.log(`   - border: ${cardStyles.border}`);
      console.log(`   - outline: ${cardStyles.outline}`);
      console.log(`   - width: ${cardStyles.width}`);
      console.log(`   - box-sizing: ${cardStyles.boxSizing}`);
      console.log(`   - Posición: left=${rect.left.toFixed(2)}px, right=${rect.right.toFixed(2)}px`);
      console.log(`   - Dimensiones reales: ${rect.width.toFixed(2)}px × ${rect.height.toFixed(2)}px`);
    }
  });

  // Calcular espacios entre tarjetas
  if (cards.length >= 2) {
    console.log('\n📏 ESPACIAMIENTO ENTRE TARJETAS:');
    for (let i = 0; i < Math.min(4, cards.length - 1); i++) {
      const rect1 = cards[i].getBoundingClientRect();
      const rect2 = cards[i + 1].getBoundingClientRect();
      
      // Verificar si están en la misma fila (comparando tops)
      const sameLine = Math.abs(rect1.top - rect2.top) < 10;
      
      if (sameLine) {
        const gap = rect2.left - rect1.right;
        console.log(`   Entre tarjeta ${i + 1} y ${i + 2} (misma fila): ${gap.toFixed(2)}px`);
      } else {
        const verticalGap = rect2.top - rect1.bottom;
        console.log(`   Entre tarjeta ${i + 1} y ${i + 2} (diferente fila): ${verticalGap.toFixed(2)}px (vertical)`);
      }
    }
  }

  // Verificar ancho del grid vs ancho de las tarjetas
  const gridRect = grid.getBoundingClientRect();
  const gridWidth = gridRect.width;
  console.log(`\n📐 ANÁLISIS DE ANCHOS:`);
  console.log(`   Ancho del grid: ${gridWidth.toFixed(2)}px`);
  
  if (cards.length >= 2) {
    const card1Rect = cards[0].getBoundingClientRect();
    const card2Rect = cards[1].getBoundingClientRect();
    const totalCardsWidth = card1Rect.width + card2Rect.width;
    const horizontalGap = card2Rect.left - card1Rect.right;
    const usedSpace = totalCardsWidth + horizontalGap;
    const unusedSpace = gridWidth - usedSpace;
    
    console.log(`   Ancho tarjeta 1: ${card1Rect.width.toFixed(2)}px`);
    console.log(`   Ancho tarjeta 2: ${card2Rect.width.toFixed(2)}px`);
    console.log(`   Gap horizontal: ${horizontalGap.toFixed(2)}px`);
    console.log(`   Espacio usado: ${usedSpace.toFixed(2)}px`);
    console.log(`   Espacio no usado: ${unusedSpace.toFixed(2)}px`);
  }

  console.log('\n================================================');
  console.log('✅ DEPURACIÓN COMPLETADA');
  console.log('💡 Revisa los valores de gap, margin, padding y box-shadow arriba');
})();
