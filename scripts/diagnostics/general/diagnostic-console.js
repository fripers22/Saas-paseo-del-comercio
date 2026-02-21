/**
 * 🔍 SCRIPT DE DIAGNÓSTICO PARA CONSOLA DEL NAVEGADOR
 * ================================================
 * 
 * Uso: Copia y pega este código completo en la consola del navegador (F12)
 * Te dirá exactamente qué está pasando con las imágenes
 */

(async function diagnosticar() {
  console.clear();
  console.log('%c🔍 INICIANDO DIAGNÓSTICO DE IMÁGENES', 'font-size: 16px; font-weight: bold; color: #3584e4;');
  console.log('='.repeat(60));

  // 1️⃣ VERIFICAR CARDS DE PLAZAS
  console.log('\n%c1️⃣ BUSCANDO CARDS DE PLAZAS', 'font-size: 14px; font-weight: bold; color: #26a269;');
  const plazaCards = document.querySelectorAll('[data-plaza-id]');
  console.log(`   Encontradas: ${plazaCards.length} cards`);
  
  if (plazaCards.length === 0) {
    console.warn('   ⚠️ No se encontraron cards de plazas en el DOM');
  }

  // 2️⃣ ANALIZAR CADA CARD
  if (plazaCards.length > 0) {
    console.log('\n%c2️⃣ ANALIZANDO CADA CARD', 'font-size: 14px; font-weight: bold; color: #26a269;');
    
    plazaCards.forEach((card, index) => {
      console.group(`   Card #${index + 1}`);
      
      const plazaId = card.getAttribute('data-plaza-id');
      const cardName = card.querySelector('.plaza-card-title')?.innerText || 'Sin nombre';
      const backgroundStyle = window.getComputedStyle(card).backgroundImage;
      const cardImg = card.querySelector('img');
      
      console.log(`   ID: ${plazaId}`);
      console.log(`   Nombre: ${cardName}`);
      console.log(`   Background Style: ${backgroundStyle}`);
      
      if (cardImg) {
        console.log(`   ✅ IMG Tag encontrado`);
        console.log(`   - src: ${cardImg.src}`);
        console.log(`   - naturalWidth: ${cardImg.naturalWidth} (0 = no cargada)`);
        console.log(`   - complete: ${cardImg.complete}`);
        console.log(`   - currentSrc: ${cardImg.currentSrc}`);
      } else {
        console.log(`   ❌ NO HAY IMG TAG en la card`);
      }
      
      console.groupEnd();
    });
  }

  // 3️⃣ VERIFICAR NETWORK REQUESTS DE IMÁGENES
  console.log('\n%c3️⃣ VERIFICANDO REQUESTS DE NETWORK', 'font-size: 14px; font-weight: bold; color: #f5a623;');
  
  // Obtener todos los requests de imagen
  const imageRequests = performance.getEntriesByType('resource').filter(r => 
    r.name.includes('/api/images/proxy') || 
    r.name.includes('.jpg') || 
    r.name.includes('.webp') ||
    r.name.includes('.png')
  );
  
  console.log(`   Total requests de imagenes: ${imageRequests.length}`);
  imageRequests.forEach((req, i) => {
    const status = req.transferSize === 0 ? '⚠️ CACHED' : `✅ ${Math.round(req.transferSize / 1024)}KB`;
    const name = new URL(req.name).pathname.split('/').pop();
    console.log(`   ${i + 1}. ${status} - ${name}`);
  });

  // 4️⃣ VERIFICAR ERRORES DE IMAGEN
  console.log('\n%c4️⃣ BUSCANDO ERRORES DE IMAGEN', 'font-size: 14px; font-weight: bold; color: #e01b24;');
  
  const allImages = document.querySelectorAll('img');
  let errorCount = 0;
  let loadedCount = 0;
  
  allImages.forEach((img) => {
    if (img.naturalWidth === 0 && img.naturalHeight === 0) {
      errorCount++;
      console.error(`   ❌ Imagen no cargó: ${img.src}`);
    } else if (img.naturalWidth > 0) {
      loadedCount++;
    }
  });
  
  console.log(`   Total imágenes en página: ${allImages.length}`);
  console.log(`   ✅ Cargadas: ${loadedCount}`);
  console.log(`   ❌ Fallidas: ${errorCount}`);

  // 5️⃣ VERIFICAR SI EL PROXY ESTÁ RESPONDIENDO
  console.log('\n%c5️⃣ TESTIENDO PROXY ENDPOINT', 'font-size: 14px; font-weight: bold; color: #3584e4;');
  
  try {
    const testURL = '/api/images/proxy?url=https://usc1.contabostorage.com/paseocomercio/test.jpg';
    const response = await fetch(testURL, { method: 'HEAD' });
    console.log(`   Status Code: ${response.status}`);
    console.log(`   Content-Type: ${response.headers.get('content-type')}`);
    console.log(`   Cache-Control: ${response.headers.get('cache-control')}`);
    
    if (response.status === 200) {
      console.log(`   ✅ PROXY FUNCIONA CORRECTAMENTE`);
    } else {
      console.warn(`   ⚠️ Proxy retorna ${response.status}`);
    }
  } catch (error) {
    console.error(`   ❌ Error al testear proxy: ${error.message}`);
  }

  // 6️⃣ VERIFICAR BACKGROUND IMAGES
  console.log('\n%c6️⃣ ANALIZANDO BACKGROUND IMAGES', 'font-size: 14px; font-weight: bold; color: #26a269;');
  
  const elementsWithBg = document.querySelectorAll('[style*="background"]');
  console.log(`   Elementos con background: ${elementsWithBg.length}`);
  
  elementsWithBg.forEach((el, i) => {
    const bg = window.getComputedStyle(el).backgroundImage;
    if (bg && bg !== 'none') {
      console.log(`   ${i + 1}. ${bg.substring(0, 80)}...`);
    }
  });

  // 7️⃣ VERIFICAR SERVICIOS / WARMUP
  console.log('\n%c7️⃣ BUSCANDO LOGS DE SERVICIO', 'font-size: 14px; font-weight: bold; color: #3584e4;');
  console.log('   Busca en los logs arriba mensajes con:');
  console.log('   - "PLAZOLETAS" (debe mostrar plazas cargadas)');
  console.log('   - "imágenes en warmup" (debe mostrar cantidad)');
  console.log('   - "📦" o "🔥" (logs del servicio)');

  // 8️⃣ RESUMEN FINAL
  console.log('\n' + '='.repeat(60));
  console.log('%c✅ RESUMEN Y RECOMENDACIONES', 'font-size: 14px; font-weight: bold; color: #26a269;');
  console.log('='.repeat(60));
  
  const summary = {
    'Cards encontradas': plazaCards.length,
    'Imágenes totales': allImages.length,
    'Imágenes cargadas': loadedCount,
    'Imágenes fallidas': errorCount,
    'Requests de network': imageRequests.length,
    'Status del proxy': 'Ver arriba'
  };
  
  console.table(summary);

  console.log('\n%c🔧 QUÉ REVISAR:', 'font-size: 12px; font-weight: bold;');
  if (plazaCards.length === 0) {
    console.log('   → Las cards no se renderizaron. Problema en HomePage.jsx');
  }
  if (errorCount > 0 && loadedCount === 0) {
    console.log('   → Las imágenes NO se están descargando. Verificar URLs proxy');
  }
  if (errorCount > loadedCount) {
    console.log('   → Hay errores de proxy. Revisar server logs: docker-commands.sh logs');
  }
  
  console.log('\n%c📋 PRÓXIMOS PASOS:', 'font-size: 12px; font-weight: bold;');
  console.log('   1. Abre DevTools: F12');
  console.log('   2. Ve a Network');
  console.log('   3. Recarga: Ctrl+Shift+R');
  console.log('   4. Busca requests a /api/images/proxy');
  console.log('   5. Verifica status (200 = ok, 404/error = problema)');
  
  console.log('\n%c💡 COPIA ESTE TEXTO PARA REPORTAR:', 'font-size: 12px; color: #f5a623; font-weight: bold;');
  console.log(`Cards: ${plazaCards.length} | Imágenes: ${loadedCount}/${allImages.length} | Errores: ${errorCount}`);
})();
