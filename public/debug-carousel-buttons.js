/**
 * Script de consola para debuggear botones de navegación del carrusel
 * Ejecutar en la consola del navegador (F12) en vista desktop
 */

console.log('🔍 === DEBUGGING CAROUSEL BUTTONS ===\n');

// 1. Verificar si los botones existen
const prevBtn = document.querySelector('.carousel-nav-prev');
const nextBtn = document.querySelector('.carousel-nav-next');

console.log('📍 EXISTENCIA DE ELEMENTOS:');
console.log(`  Botón anterior (.carousel-nav-prev): ${prevBtn ? '✅ Existe' : '❌ NO EXISTE'}`);
console.log(`  Botón siguiente (.carousel-nav-next): ${nextBtn ? '✅ Existe' : '❌ NO EXISTE'}\n`);

if (!prevBtn || !nextBtn) {
  console.error('❌ Los botones no existen en el DOM. Verifica PlazaGrid.jsx');
  return;
}

// 2. Dimensiones y posicionamiento
console.log('📏 DIMENSIONES:');
const prevRect = prevBtn.getBoundingClientRect();
const nextRect = nextBtn.getBoundingClientRect();

console.log('  Botón ANTERIOR:');
console.log(`    - Posición: top=${prevRect.top}px, left=${prevRect.left}px`);
console.log(`    - Tamaño: ${prevRect.width}x${prevRect.height}px`);
console.log(`    - Visible: ${prevRect.width > 0 && prevRect.height > 0 ? '✅' : '❌'}`);

console.log('  Botón SIGUIENTE:');
console.log(`    - Posición: top=${nextRect.top}px, right=${window.innerWidth - nextRect.right}px`);
console.log(`    - Tamaño: ${nextRect.width}x${nextRect.height}px`);
console.log(`    - Visible: ${nextRect.width > 0 && nextRect.height > 0 ? '✅' : '❌'}\n`);

// 3. Estilos computados
console.log('🎨 ESTILOS APLICADOS:');
const prevStyles = window.getComputedStyle(prevBtn);
const nextStyles = window.getComputedStyle(nextBtn);

const keysToCheck = [
  'position', 'left', 'right', 'top', 'bottom',
  'display', 'visibility', 'opacity', 'zIndex',
  'pointerEvents', 'cursor', 'width', 'height'
];

console.log('  Botón ANTERIOR:');
keysToCheck.forEach(key => {
  console.log(`    - ${key}: ${prevStyles[key]}`);
});

console.log('  Botón SIGUIENTE:');
keysToCheck.forEach(key => {
  console.log(`    - ${key}: ${nextStyles[key]}`);
});

// 4. Verificar parent context
console.log('\n👨‍👩‍👧 CONTEXT DE PARENT:');
const wrapper = prevBtn.closest('.plaza-carousel-wrapper');
console.log(`  Wrapper encontrado: ${wrapper ? '✅' : '❌'}`);
if (wrapper) {
  const wrapperRect = wrapper.getBoundingClientRect();
  console.log(`  Wrapper posición: top=${wrapperRect.top}px, left=${wrapperRect.left}px`);
  console.log(`  Wrapper tamaño: ${wrapperRect.width}x${wrapperRect.height}px`);
  
  const wrapperStyles = window.getComputedStyle(wrapper);
  console.log(`  Wrapper position: ${wrapperStyles.position}`);
  console.log(`  Wrapper overflow: ${wrapperStyles.overflow}`);
  console.log(`  Wrapper zIndex: ${wrapperStyles.zIndex}`);
}

// 5. Verificar calculos de clamp()
console.log('\n📐 CÁLCULOS DE CLAMP:');
const vw = window.innerWidth / 100;
const clampMin = Math.max(1 * vw, 1);  // clamp(1%, 2vw, 4%)
const clampMax = Math.min(2 * vw, 4);

console.log(`  Viewport width: ${window.innerWidth}px`);
console.log(`  1vw = ${vw.toFixed(2)}px`);
console.log(`  2vw = ${(2 * vw).toFixed(2)}px`);
console.log(`  clamp(1%, 2vw, 4%) debe estar entre ${clampMin.toFixed(2)}px y ${clampMax.toFixed(2)}px`);

// 6. Event listeners
console.log('\n🎯 EVENT LISTENERS:');
const prevClone = prevBtn.cloneNode(true);
const nextClone = nextBtn.cloneNode(true);

prevBtn.parentNode.replaceChild(prevClone, prevBtn);
nextBtn.parentNode.replaceChild(nextClone, nextBtn);

console.log('  (Clonados para resetear listeners, recarga si necesitas)');

// 7. Test visual - resaltar botones
console.log('\n🎨 TEST VISUAL:');
console.log('  Resaltando botones en ROJO durante 5 segundos...');

prevClone.style.outline = '3px solid red';
nextClone.style.outline = '3px solid red';

setTimeout(() => {
  prevClone.style.outline = '';
  nextClone.style.outline = '';
  console.log('  ✅ Resaltado removido');
}, 5000);

// 8. Verificar si están fuera del viewport
console.log('\n🚨 VERIFICACIÓN VIEWPORT:');
const inViewportPrev = prevRect.left >= 0 && prevRect.left <= window.innerWidth;
const inViewportNext = nextRect.right >= 0 && nextRect.right <= window.innerWidth;

console.log(`  Botón anterior dentro del viewport: ${inViewportPrev ? '✅' : '❌'}`);
console.log(`  Botón siguiente dentro del viewport: ${inViewportNext ? '✅' : '❌'}`);

if (!inViewportPrev) {
  console.warn(`  ⚠️ Botón anterior está fuera: left=${prevRect.left}px`);
}
if (!inViewportNext) {
  console.warn(`  ⚠️ Botón siguiente está fuera: right=${window.innerWidth - nextRect.right}px`);
}

// 9. Resumen
console.log('\n📋 CHECKLIST:');
console.log(`  ✓ Botones existen en DOM`);
console.log(`  ${prevRect.width > 0 ? '✓' : '✗'} Botones tienen dimensiones`);
console.log(`  ${prevStyles.position !== 'static' ? '✓' : '✗'} Posicionamiento correcto (position: ${prevStyles.position})`);
console.log(`  ${prevStyles.zIndex !== 'auto' ? '✓' : '✗'} Z-index definido: ${prevStyles.zIndex}`);
console.log(`  ${inViewportPrev && inViewportNext ? '✓' : '✗'} Botones dentro del viewport`);
console.log(`  ${prevStyles.display !== 'none' && nextStyles.display !== 'none' ? '✓' : '✗'} Display no es 'none'`);

console.log('\n💡 SUGERENCIAS:');
if (prevStyles.position === 'static') {
  console.warn('  ⚠️ Los botones tienen position: static. Deberían ser absolute o fixed');
}
if (prevStyles.zIndex === 'auto' || parseInt(prevStyles.zIndex) < 10) {
  console.warn(`  ⚠️ Z-index es bajo (${prevStyles.zIndex}). Podrían estar detrás de otros elementos`);
}
if (prevRect.width === 0 || prevRect.height === 0) {
  console.warn('  ⚠️ Los botones no tienen dimensiones. Verifica width/height en CSS');
}
if (prevStyles.visibility === 'hidden' || prevStyles.display === 'none') {
  console.warn('  ⚠️ Los botones están ocultos por visibility o display');
}

// 10. Comando para inspeccionar elementos
console.log('\n🔧 COMANDOS ÚTILES:');
console.log('  inspect(document.querySelector(".carousel-nav-prev"))  // Ver HTML del botón anterior');
console.log('  inspect(document.querySelector(".carousel-nav-next"))  // Ver HTML del botón siguiente');
console.log('  inspect(document.querySelector(".plaza-carousel-wrapper"))  // Ver wrapper');

console.log('\n✅ Debugging completado. Verifica la info arriba.');
