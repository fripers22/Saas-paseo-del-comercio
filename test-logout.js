// Script para probar logout manualmente
async function testLogout() {
  try {
    console.log('Probando logout...');
    
    // Simular logout de Clerk
    const response = await fetch('/api/clerk/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    console.log('Status:', response.status);
    console.log('Content-Type:', response.headers.get('content-type'));
    
    const text = await response.text();
    console.log('Respuesta (primeros 500 chars):', text.substring(0, 500));
    
    // Intentar parsear como JSON
    try {
      const json = JSON.parse(text);
      console.log('JSON parseado:', json);
    } catch (jsonError) {
      console.log('No es JSON válido:', jsonError.message);
    }
    
  } catch (error) {
    console.error('Error en test:', error);
  }
}

// Ejecutar si estamos en navegador
if (typeof window !== 'undefined') {
  window.testLogout = testLogout;
  console.log('Función testLogout disponible. Ejecuta: testLogout()');
}