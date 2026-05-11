/**
 * API Route: /api/debug/health
 * 
 * Endpoint de health check para verificar que:
 * 1. El servidor está en línea
 * 2. Las variables de entorno están configuradas
 * 3. La conexión a Supabase está funcionando
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  const health = {
    server: 'OK',
    timestamp: new Date().toISOString(),
    environment: {
      nodeEnv: process.env.NODE_ENV,
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ configured' : '❌ missing',
      supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ configured' : '❌ missing',
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ configured' : '❌ missing',
    },
    tests: {}
  };

  // Test 1: Verificar que Supabase está disponible
  try {
    console.log('🧪 [Health] Test 1: Verificando conexión a Supabase...');
    const { data: testData, error: testError } = await supabaseAdmin
      .from('usuario')
      .select('count', { count: 'exact' })
      .limit(1);
    
    if (testError) {
      health.tests.supabase = `❌ Error: ${testError.message}`;
      console.error('❌ Supabase error:', testError);
    } else {
      health.tests.supabase = '✅ Conectado';
      console.log('✅ Supabase conectado correctamente');
    }
  } catch (error) {
    health.tests.supabase = `❌ Excepción: ${error.message}`;
    console.error('❌ Supabase exception:', error);
  }

  // Test 2: Verificar tabla de usuario
  try {
    console.log('🧪 [Health] Test 2: Verificando tabla usuario...');
    const { data: usuarioData, error: usuarioError, count } = await supabaseAdmin
      .from('usuario')
      .select('id, clerk_user_id, nombre_completo', { count: 'exact' })
      .limit(1);
    
    if (usuarioError) {
      health.tests.usuarioTable = `❌ ${usuarioError.message}`;
    } else {
      health.tests.usuarioTable = `✅ Tabla accessible (${count || 0} registros)`;
      if (usuarioData && usuarioData.length > 0) {
        health.tests.usuarioSample = {
          id: usuarioData[0].id,
          hasClerkId: !!usuarioData[0].clerk_user_id,
          nombre: usuarioData[0].nombre_completo?.substring(0, 20) + '...'
        };
      }
    }
  } catch (error) {
    health.tests.usuarioTable = `❌ ${error.message}`;
  }

  // Test 3: Verificar tabla tienda
  try {
    console.log('🧪 [Health] Test 3: Verificando tabla tienda...');
    const { data: tiendaData, error: tiendaError, count } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre, id_propietario', { count: 'exact' })
      .limit(1);
    
    if (tiendaError) {
      health.tests.tiendaTable = `❌ ${tiendaError.message}`;
    } else {
      health.tests.tiendaTable = `✅ Tabla accessible (${count || 0} registros)`;
      if (tiendaData && tiendaData.length > 0) {
        health.tests.tiendaSample = {
          id: tiendaData[0].id,
          nombre: tiendaData[0].nombre?.substring(0, 30),
          ownerId: tiendaData[0].id_propietario
        };
      }
    }
  } catch (error) {
    health.tests.tiendaTable = `❌ ${error.message}`;
  }

  // Test 4: Verificar que tabla tienda tiene relaciones con usuario
  try {
    console.log('🧪 [Health] Test 4: Verificando relaciones tienda->usuario...');
    const { error: relError } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre, usuario!inner(id, clerk_user_id)', { count: 'exact' })
      .limit(1);
    
    if (relError) {
      health.tests.tiendaUsuarioRel = `⚠️ ${relError.message}`;
    } else {
      health.tests.tiendaUsuarioRel = '✅ Relación accessible';
    }
  } catch (error) {
    health.tests.tiendaUsuarioRel = `❌ ${error.message}`;
  }

  console.log('📊 Health check completo:', health);
  res.status(200).json(health);
}
