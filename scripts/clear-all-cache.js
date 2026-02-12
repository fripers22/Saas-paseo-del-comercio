/**
 * Script para limpiar todo el caché de productos
 * 
 * Este script limpia:
 * - Caché de Node (servidor)
 * - Caché del navegador (localStorage)
 * 
 * Uso: node scripts/clear-all-cache.js
 */

console.log('🧹 Limpiando caché de productos...\n');

// 1. Limpiar caché del servidor
fetch('http://localhost:3000/api/cardsproductos?invalidate=true', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({})
})
.then(res => res.json())
.then(data => {
  if (data.success) {
    console.log('✅ Caché del servidor limpiado');
  } else {
    console.log('⚠️ Error al limpiar caché del servidor:', data.message);
  }
})
.catch(err => {
  console.log('❌ Error al conectar con el servidor:', err.message);
  console.log('   Asegúrate de que el servidor esté corriendo en http://localhost:3000');
});

console.log('\n📋 PASOS ADICIONALES PARA COMPLETAR LA LIMPIEZA:');
console.log('1. Abre el navegador y presiona F12 (DevTools)');
console.log('2. Ve a la pestaña "Application" o "Aplicación"');
console.log('3. En el menú lateral, busca "Local Storage" y "Session Storage"');
console.log('4. Haz clic derecho y selecciona "Clear" o "Limpiar"');
console.log('5. Recarga la página con Ctrl+Shift+R (Windows) o Cmd+Shift+R (Mac)');
console.log('\n✅ Después de estos pasos, el caché estará completamente limpio');
