/**
 * Script de Diagnóstico para problemas de Dashboard
 * Ejecuta en la consola del navegador para diagnosticar en vivo
 * 
 * Copia todo el contenido de este archivo y pégalo en la consola del navegador
 */

(async () => {
  console.log('🔍 === DIAGNÓSTICO DE DASHBOARD ===');
  console.log(`📅 Fecha: ${new Date().toISOString()}`);
  console.log(`🌍 URL: ${window.location.href}`);
  console.log(`📱 Entorno: ${process.env.NODE_ENV}`);
  
  // 1. Verificar autenticación de Clerk
  console.log('\n1️⃣ Verificando autenticación de Clerk...');
  
  if (typeof window !== 'undefined' && window.__clerk) {
    try {
      const user = await window.__clerk.user;
      if (user) {
        console.log('✅ Usuario de Clerk encontrado:');
        console.log('   - ID:', user.id);
        console.log('   - Email:', user.emailAddresses?.[0]?.emailAddress);
        console.log('   - Nombre:', user.firstName, user.lastName);
      } else {
        console.log('❌ No hay usuario de Clerk autenticado');
      }
    } catch (e) {
      console.log('⚠️ No se pudo acceder a Clerk:', e.message);
    }
  } else {
    console.log('⚠️ Clerk no está disponible en window');
  }

  // 2. Obtener Clerk ID desde localStorage o sessionStorage
  console.log('\n2️⃣ Buscando Clerk ID en storage...');
  
  try {
    const userId = await fetch('/api/usuarios/sync', {
      method: 'GET',
      credentials: 'include'
    })
    .then(r => r.json())
    .then(data => data.usuario?.clerk_user_id || data.usuario?.id);
    
    if (userId) {
      console.log('✅ Clerk ID encontrado en sesión:', userId.substring(0, 15) + '...');
    } else {
      console.log('⚠️ No hay Clerk ID en la sesión');
    }
  } catch (e) {
    console.log('❌ Error al verificar sesión:', e.message);
  }

  // 3. Verificar tienda del usuario
  console.log('\n3️⃣ Verificando tienda del usuario...');
  
  try {
    // Obtener Clerk ID del usuario actual
    const syncResponse = await fetch('/api/usuarios/sync', {
      method: 'GET',
      credentials: 'include'
    });
    
    if (!syncResponse.ok) {
      console.log('❌ No autenticado (status:', syncResponse.status + ')');
    } else {
      const syncData = await syncResponse.json();
      const clerkId = syncData.usuario?.clerk_user_id;
      
      if (!clerkId) {
        console.log('⚠️ No se pudo obtener Clerk ID del servidor');
        return;
      }
      
      console.log('   Clerk ID:', clerkId.substring(0, 15) + '...');
      
      // Obtener tiendas
      const storesResponse = await fetch(`/api/tiendas/by-user?clerkUserId=${clerkId}`);
      const storesData = await storesResponse.json();
      
      if (storesResponse.ok && storesData.success && storesData.data && storesData.data.length > 0) {
        console.log('✅ Usuario tiene', storesData.count, 'tienda(s):');
        storesData.data.forEach(tienda => {
          console.log(`   - ${tienda.nombre} (ID: ${tienda.id})`);
        });
      } else {
        console.log('❌ No se encontraron tiendas para este usuario');
        console.log('   Respuesta del servidor:', storesData);
      }
    }
  } catch (e) {
    console.log('❌ Error al verificar tiendas:', e.message);
  }

  // 4. Ejecutar diagnóstico del servidor
  console.log('\n4️⃣ Ejecutando diagnóstico del servidor...');
  
  try {
    const diagResponse = await fetch('/api/diagnostico/user-identity', {
      method: 'GET',
      credentials: 'include'
    });
    
    if (diagResponse.ok) {
      const diag = await diagResponse.json();
      console.log('✅ Diagnóstico del servidor:');
      console.log(JSON.stringify(diag, null, 2));
    } else {
      console.log('❌ Endpoint de diagnóstico no disponible (status:', diagResponse.status + ')');
    }
  } catch (e) {
    console.log('❌ Error al obtener diagnóstico:', e.message);
  }

  // 5. Resumen
  console.log('\n📋 === RESUMEN ===');
  console.log('Si todo está ✅, tu usuario debería ver el dashboard en el header.');
  console.log('Si hay ❌, el problema está en la verificación de identidad o tienda.');
  console.log('\n💡 PRÓXIMOS PASOS:');
  console.log('1. Copia el contenido de la consola anterior');
  console.log('2. Comparte el diagnóstico con el equipo técnico');
  console.log('3. Verifica si el problema es local o en producción comparando ambos entornos');
  
})();
