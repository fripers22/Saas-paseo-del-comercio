// =========================================
// SCRIPT DE PRUEBA: Sistema de Notificaciones Realtime
// =========================================
// 
// Este script te ayuda a probar el sistema de notificaciones
// Ejecutar desde la consola del navegador
// 
// @created 2026-01-22

console.log('🧪 Iniciando prueba del sistema de notificaciones...');

// 1. Verificar que Supabase está conectado
fetch('/api/notificaciones')
  .then(res => res.json())
  .then(data => {
    console.log('✅ API de notificaciones funciona:', data);
  })
  .catch(err => {
    console.error('❌ Error en API:', err);
  });

// 2. Verificar cliente de Supabase
import { supabase } from '@/lib/supabaseClient';
console.log('✅ Cliente Supabase importado:', supabase);

// 3. Probar suscripción Realtime
const testChannel = supabase
  .channel('test-connection')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'notificacion'
  }, (payload) => {
    console.log('🔔 Evento Realtime recibido:', payload);
  })
  .subscribe((status) => {
    console.log('📡 Estado de suscripción:', status);
    if (status === 'SUBSCRIBED') {
      console.log('✅ WebSocket conectado correctamente');
    }
  });

// Para limpiar la suscripción después de 10 segundos
setTimeout(() => {
  supabase.removeChannel(testChannel);
  console.log('🔌 Suscripción de prueba cerrada');
}, 10000);

console.log(`
📋 INSTRUCCIONES DE PRUEBA:
1. Abre dos navegadores (o pestañas en incógnito)
2. Login con dos usuarios diferentes (A y B)
3. Usuario A: Ve a "Gestión de Organizaciones" → Invitar miembro
4. Usuario A: Invita al email del Usuario B
5. Usuario B: Deberías ver el badge aparecer INSTANTÁNEAMENTE sin refrescar
6. Usuario B: Click en la campana → Verás la invitación
7. Click en la notificación → Se marca como leída y badge = 0

🎯 RESULTADO ESPERADO:
- Badge aparece en < 1 segundo
- No hay necesidad de refrescar la página
- Console muestra: "🔔 Nueva notificación en tiempo real"
`);
