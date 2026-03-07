/**
 * Script de debugging para el dashboard - ejecutar en la consola del navegador
 * 
 * Pasos:
 * 1. Abre https://prueba.paseodelcomercio.com/dashboard
 * 2. Abre DevTools (F12)
 * 3. Ve a la pestaña "Console"
 * 4. Copia y pega el siguiente código
 * 5. Presiona Enter y mira los resultados
 * 
 * O simplemente visita: https://prueba.paseodelcomercio.com/api/debug/health
 */

// Test 1: Verificar salud del servidor
async function testHealth() {
  console.log('🧪 Test 1: Verificando salud del servidor...');
  try {
    const response = await fetch('/api/debug/health');
    const data = await response.json();
    console.log('✅ Health check:', data);
    return data;
  } catch (error) {
    console.error('❌ Error en health check:', error);
    return null;
  }
}

// Test 2: Obtener tiendas por usuario
async function testGetTiendas(clerkUserId) {
  console.log(`🧪 Test 2: Obteniendo tiendas para clerkUserId: ${clerkUserId}...`);
  try {
    const response = await fetch(`/api/tiendas/by-user?clerkUserId=${clerkUserId}`);
    console.log(`Response status: ${response.status}`);
    const data = await response.json();
    console.log('✅ Response data:', data);
    return data;
  } catch (error) {
    console.error('❌ Error al obtener tiendas:', error);
    return null;
  }
}

// Test 3: Obtener usuario actual desde Clerk
async function getCurrentUser() {
  console.log('🧪 Test 3: Obteniendo usuario actual de Clerk...');
  
  // @clerk/nextjs proporciona useUser() hook
  // Pero podemos intentar acceder al objeto de Clerk globalmente
  if (typeof window !== 'undefined' && window.__clerkClient) {
    try {
      const user = await window.__clerkClient.currentUser();
      console.log('✅ Current user:', user);
      return user;
    } catch (error) {
      console.error('❌ Error al obtener usuario:', error);
    }
  } else {
    console.log('⚠️ Clerk client no disponible en window');
  }
  return null;
}

// Función principal de debugging
async function runAllTests() {
  console.clear();
  console.log('%c=== DEBUGGING DASHBOARD ===', 'font-size: 16px; font-weight: bold; color: #3584e4');
  
  // Test 1
  const health = await testHealth();
  console.log('');
  
  // Para Test 2, necesitamos el clerk user ID
  // Intentamos obtenerlo de varias formas:
  // 1. Del localStorage de Clerk
  // 2. Del objeto global
  
  let clerkUserId = null;
  
  // Intentar desde localStorage
  const clerkSession = localStorage.getItem('__clerk');
  if (clerkSession) {
    try {
      const sessionData = JSON.parse(clerkSession);
      clerkUserId = sessionData?.user?.id;
      console.log(`📌 Clerk User ID desde localStorage: ${clerkUserId}`);
    } catch (e) {
      console.log('⚠️ No se pudo parsear localStorage de Clerk');
    }
  }
  
  // Si no encontramos el ID, mostrar al usuario que lo obtenga manualmente
  if (!clerkUserId) {
    console.log('%c⚠️ No se pudo obtener el Clerk User ID', 'color: #f5a623');
    console.log('Para continuar con los tests, obtén tu Clerk User ID:');
    console.log('1. Abre DevTools');
    console.log('2. Va a Application > Local Storage > https://prueba.paseodelcomercio.com');
    console.log('3. Busca "__clerk" y busca la clave "user" -> "id"');
    console.log('4. Luego ejecuta: testGetTiendas("tu-clerk-id")');
    return;
  }
  
  // Test 2
  const tiendas = await testGetTiendas(clerkUserId);
  console.log('');
  
  // Resumen
  console.log('%c=== RESUMEN ===', 'font-size: 14px; font-weight: bold; color: #26a269');
  console.log('✅ Si ves esto, al menos la consola está funcionando');
  console.log(`Server Health: ${health?.server === 'OK' ? '✅' : '❌'}`);
  console.log(`Supabase conectado: ${health?.tests?.supabase?.includes('✅') ? '✅' : '❌'}`);
  console.log(`Tiendas obtenidas: ${tiendas?.success ? '✅' : '❌'} (${tiendas?.count || 0} tiendas)`);
  
  if (tiendas?.error) {
    console.error('❌ Error específico:', tiendas.message);
  }
}

// Ejecutar tests
console.log('%c👉 Ejecutando debugging...', 'font-size: 12px; color: #3584e4');
runAllTests();

// Exportar funciones para uso manual
window.debugDashboard = {
  testHealth,
  testGetTiendas,
  getCurrentUser,
  runAllTests
};

console.log('%c💡 Funciones disponibles:', 'color: #3584e4; font-weight: bold');
console.log('- debugDashboard.testHealth()');
console.log('- debugDashboard.testGetTiendas("clerk-user-id")');
console.log('- debugDashboard.runAllTests()');
