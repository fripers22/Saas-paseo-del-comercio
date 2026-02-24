/**
 * Script de diagnóstico simplificado - Usa endpoints de la API
 */

async function diagnosticar() {
  console.log('\n📊 === DIAGNÓSTICO DE ESTADÍSTICAS ===\n');
  
  try {
    // Para este script, necesitamos tener un usuario autenticado and a tienda
    // Vamos a usar curl or PowerShell para hacer las llamadas

    console.log('⚠️  Este script necesita autenticación de Clerk');
    console.log('Para diagnosticar, visita: http://localhost:3001/dashboard/estadisticas');
    console.log('Y verifica en la consola del navegador los datos que se cargan.\n');
    
    // Alternativa: mostrar qué endpoints existen
    console.log('Endpoints disponibles para estadísticas:');
    console.log('  - GET /api/estadisticas/kpis?tiendaId=XXX');
    console.log('  - GET /api/estadisticas/historico?tiendaId=XXX');
    console.log('  - GET /api/estadisticas/productos/top?tiendaId=XXX&metrica=visualizaciones');
    console.log('  - POST /api/estadisticas/batch (para enviar interacciones)\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

diagnosticar().then(() => {
  console.log('✅ Diagnóstico completado\n');
  process.exit(0);
});
