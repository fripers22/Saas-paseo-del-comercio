/**
 * API Route: /api/debug/test-db
 * 
 * Test simple de conexión a Supabase
 * Útil para identificar si el problema es de conectividad o de lógica
 */

import { createClient } from '@supabase/supabase-js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  console.log('🧪 [TestDB] Iniciando test de BD...');
  console.log('Env vars:');
  console.log(`  - NEXT_PUBLIC_SUPABASE_URL: ${process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅' : '❌'}`);
  console.log(`  - NEXT_PUBLIC_SUPABASE_ANON_KEY: ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅' : '❌'}`);
  console.log(`  - SUPABASE_SERVICE_ROLE_KEY: ${process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅' : '❌'}`);

  const result = {
    status: 'pending',
    tests: {},
    errors: []
  };

  // Test 1: Crear cliente
  try {
    console.log('📝 Creando cliente Supabase...');
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: { autoRefreshToken: false, persistSession: false }
      }
    );
    result.tests.clientCreated = '✅ Cliente creado';
    console.log('✅ Cliente creado');
  } catch (error) {
    result.errors.push(`Error creando cliente: ${error.message}`);
    result.tests.clientCreated = `❌ ${error.message}`;
    console.error('❌ Error creando cliente:', error);
    res.status(500).json(result);
    return;
  }

  // Test 2: Query simple
  try {
    console.log('📝 Haciendo query simple de usuario...');
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: { autoRefreshToken: false, persistSession: false }
      }
    );

    const { data, error, count } = await supabase
      .from('usuario')
      .select('id, clerk_user_id, nombre_completo', { count: 'exact' })
      .limit(1);

    if (error) {
      result.tests.queryUsuario = `❌ ${error.message}`;
      result.errors.push(`Error en query usuario: ${error.message}`);
      console.error('❌ Error en query:', error);
    } else {
      result.tests.queryUsuario = `✅ Query exitosa (${count} registros)`;
      if (data && data.length > 0) {
        result.sampleUsuario = {
          id: data[0].id,
          hasClerkId: !!data[0].clerk_user_id,
          nombre: data[0].nombre_completo?.substring(0, 30)
        };
      }
      console.log('✅ Query exitosa:', { count, sampleData: result.sampleUsuario });
    }
  } catch (error) {
    result.tests.queryUsuario = `❌ Excepción: ${error.message}`;
    result.errors.push(`Excepción en query usuario: ${error.message}`);
    console.error('❌ Excepción:', error);
  }

  // Test 3: Búsqueda por clerk_user_id
  try {
    console.log('📝 Test de búsqueda por clerk_user_id...');
    const testClerkId = 'test-clerk-123';
    
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: { autoRefreshToken: false, persistSession: false }
      }
    );

    const { data, error } = await supabase
      .from('usuario')
      .select('id')
      .eq('clerk_user_id', testClerkId)
      .maybeSingle();

    if (error) {
      result.tests.queryByClerkId = `❌ ${error.message}`;
      result.errors.push(`Error en query by clerk_id: ${error.message}`);
      console.error('❌ Error:', error);
    } else {
      result.tests.queryByClerkId = `✅ Query por clerk_id exitosa`;
      console.log('✅ Query exitosa. Encontrado:', data ? 'sí' : 'no');
    }
  } catch (error) {
    result.tests.queryByClerkId = `❌ Excepción: ${error.message}`;
    result.errors.push(`Excepción en query by clerk_id: ${error.message}`);
    console.error('❌ Excepción:', error);
  }

  result.status = result.errors.length === 0 ? 'success' : 'failed';
  console.log('✅ Test completo:', result);

  res.status(result.status === 'success' ? 200 : 500).json(result);
}
