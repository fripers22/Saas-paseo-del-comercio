/**
 * LIMPIADOR DE CACHÉ PARA TESTING
 * 
 * Ejecutar en console para limpiar todo el caché del navegador
 * y permitir que las nuevas Signed URLs se carguen
 */

(async function clearAllCaches() {
  console.log('%c🧹 LIMPIANDO CACHÉ...', 'font-size: 16px; color: #e74c3c; font-weight: bold;');

  // 1. Limpiar localStorage
  try {
    localStorage.clear();
    console.log('✅ localStorage limpiado');
  } catch (e) {
    console.log('⚠️  localStorage no disponible (modo incógnito)');
  }

  // 2. Limpiar sessionStorage
  try {
    sessionStorage.clear();
    console.log('✅ sessionStorage limpiado');
  } catch (e) {
    console.log('⚠️  sessionStorage no disponible');
  }

  // 3. Limpiar IndexedDB
  try {
    const dbs = await indexedDB.databases?.() || [];
    if (dbs && dbs.length > 0) {
      for (const db of dbs) {
        indexedDB.deleteDatabase(db.name);
      }
      console.log('✅ IndexedDB limpiado');
    } else {
      console.log('ℹ️  IndexedDB vacío');
    }
  } catch (e) {
    console.log('⚠️  IndexedDB no disponible');
  }

  console.log('%c🔄 Recargando página en 1 segundo...', 'color: #3498db; font-weight: bold;');
  
  // Recargar página
  setTimeout(() => {
    window.location.reload();
  }, 1000);
})();
