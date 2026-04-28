/**
 * Script de migración de Clerk IDs
 * 
 * Este script sincroniza los clerk_user_id en la base de datos
 * con los IDs actuales de la cuenta de Clerk.
 * 
 * Uso:
 *   node scripts/migrate-clerk-ids.js
 * 
 * @created 2026-04-22
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

// Configurar __dirname para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../.env') });

// Validar variables de entorno
const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!CLERK_SECRET_KEY) {
  console.error('❌ ERROR: CLERK_SECRET_KEY no está configurada en .env');
  process.exit(1);
}

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ ERROR: Variables de Supabase no configuradas en .env');
  process.exit(1);
}

// Crear cliente de Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  }
});

// Función para buscar usuario en Clerk por email
async function buscarUsuarioEnClerkPorEmail(email) {
  try {
    const response = await fetch(`https://api.clerk.com/v1/users?email_address=${encodeURIComponent(email)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${CLERK_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`   ⚠️  Error de Clerk API (${response.status}):`, errorText);
      return null;
    }

    const data = await response.json();
    
    if (Array.isArray(data) && data.length > 0) {
      return data[0]; // Retornar primer usuario encontrado
    }
    
    return null;
  } catch (error) {
    console.error(`   ❌ Error de red buscando en Clerk:`, error.message);
    return null;
  }
}

// Función principal de migración
async function migrateClerkIds() {
  console.log('🔄 SCRIPT DE MIGRACIÓN DE CLERK IDs');
  console.log('=====================================\n');
  console.log(`📅 Fecha: ${new Date().toISOString()}`);
  console.log(`🔑 Clerk Key: ${CLERK_SECRET_KEY.substring(0, 20)}...`);
  console.log(`🗄️  Supabase URL: ${SUPABASE_URL}\n`);
  
  // Paso 1: Obtener todos los usuarios de la BD
  console.log('📊 PASO 1: Obteniendo usuarios de la base de datos...\n');
  
  const { data: usuarios, error } = await supabase
    .from('usuario')
    .select('id, email, clerk_user_id, nombre_completo')
    .order('id', { ascending: true });
  
  if (error) {
    console.error('❌ Error obteniendo usuarios de BD:', error);
    process.exit(1);
  }
  
  if (!usuarios || usuarios.length === 0) {
    console.log('⚠️  No se encontraron usuarios en la base de datos.');
    process.exit(0);
  }
  
  console.log(`✅ Encontrados ${usuarios.length} usuarios en la BD\n`);
  console.log('=====================================\n');
  
  // Estadísticas
  let actualizados = 0;
  let yaActualizados = 0;
  let noExistenEnClerk = 0;
  let errores = 0;
  const detalles = [];
  
  // Paso 2: Para cada usuario, buscar en Clerk y actualizar
  console.log('🔄 PASO 2: Sincronizando con Clerk...\n');
  
  for (let i = 0; i < usuarios.length; i++) {
    const usuario = usuarios[i];
    const numero = `[${i + 1}/${usuarios.length}]`;
    
    console.log(`${numero} Procesando: ${usuario.email}`);
    console.log(`   ID BD: ${usuario.id}`);
    console.log(`   Nombre: ${usuario.nombre_completo || 'N/A'}`);
    console.log(`   Clerk ID actual: ${usuario.clerk_user_id || 'NULL'}`);
    
    try {
      // Buscar usuario en Clerk por email
      const clerkUser = await buscarUsuarioEnClerkPorEmail(usuario.email);
      
      if (!clerkUser) {
        console.log(`   ⚠️  NO EXISTE en Clerk (usuario no registrado en la nueva cuenta)`);
        noExistenEnClerk++;
        detalles.push({
          email: usuario.email,
          status: 'NO_EXISTE_EN_CLERK',
          clerkIdAntiguo: usuario.clerk_user_id,
          clerkIdNuevo: null
        });
        console.log('');
        continue;
      }
      
      const nuevoClerkId = clerkUser.id;
      console.log(`   🔍 Encontrado en Clerk: ${nuevoClerkId}`);
      
      // Verificar si ya está actualizado
      if (usuario.clerk_user_id === nuevoClerkId) {
        console.log(`   ✅ YA ACTUALIZADO (ID coincide)`);
        yaActualizados++;
        detalles.push({
          email: usuario.email,
          status: 'YA_ACTUALIZADO',
          clerkIdAntiguo: usuario.clerk_user_id,
          clerkIdNuevo: nuevoClerkId
        });
        console.log('');
        continue;
      }
      
      // Actualizar clerk_user_id en la BD
      console.log(`   🔄 Actualizando clerk_user_id...`);
      
      const { error: updateError } = await supabase
        .from('usuario')
        .update({ clerk_user_id: nuevoClerkId })
        .eq('id', usuario.id);
      
      if (updateError) {
        console.error(`   ❌ ERROR actualizando:`, updateError.message);
        errores++;
        detalles.push({
          email: usuario.email,
          status: 'ERROR',
          clerkIdAntiguo: usuario.clerk_user_id,
          clerkIdNuevo: nuevoClerkId,
          error: updateError.message
        });
      } else {
        console.log(`   ✅ ACTUALIZADO EXITOSAMENTE`);
        console.log(`      Antiguo: ${usuario.clerk_user_id || 'NULL'}`);
        console.log(`      Nuevo: ${nuevoClerkId}`);
        actualizados++;
        detalles.push({
          email: usuario.email,
          status: 'ACTUALIZADO',
          clerkIdAntiguo: usuario.clerk_user_id,
          clerkIdNuevo: nuevoClerkId
        });
      }
      
      console.log('');
      
      // Delay para no saturar la API de Clerk (100ms entre requests)
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error(`   ❌ ERROR INESPERADO:`, error.message);
      errores++;
      detalles.push({
        email: usuario.email,
        status: 'ERROR_INESPERADO',
        clerkIdAntiguo: usuario.clerk_user_id,
        clerkIdNuevo: null,
        error: error.message
      });
      console.log('');
    }
  }
  
  // Paso 3: Generar reporte final
  console.log('=====================================');
  console.log('📊 REPORTE FINAL DE MIGRACIÓN');
  console.log('=====================================\n');
  
  console.log(`📈 ESTADÍSTICAS:`);
  console.log(`   Total usuarios procesados: ${usuarios.length}`);
  console.log(`   ✅ Actualizados: ${actualizados}`);
  console.log(`   ℹ️  Ya actualizados: ${yaActualizados}`);
  console.log(`   ⚠️  No existen en Clerk: ${noExistenEnClerk}`);
  console.log(`   ❌ Errores: ${errores}\n`);
  
  // Mostrar detalles de actualizaciones
  if (actualizados > 0) {
    console.log(`✅ USUARIOS ACTUALIZADOS (${actualizados}):`);
    detalles
      .filter(d => d.status === 'ACTUALIZADO')
      .forEach((d, i) => {
        console.log(`   ${i + 1}. ${d.email}`);
        console.log(`      Antiguo: ${d.clerkIdAntiguo || 'NULL'}`);
        console.log(`      Nuevo: ${d.clerkIdNuevo}`);
      });
    console.log('');
  }
  
  // Mostrar usuarios que no existen en Clerk
  if (noExistenEnClerk > 0) {
    console.log(`⚠️  USUARIOS QUE NO EXISTEN EN CLERK (${noExistenEnClerk}):`);
    console.log(`   (Estos usuarios necesitan registrarse de nuevo en Clerk)\n`);
    detalles
      .filter(d => d.status === 'NO_EXISTE_EN_CLERK')
      .forEach((d, i) => {
        console.log(`   ${i + 1}. ${d.email}`);
      });
    console.log('');
  }
  
  // Mostrar errores si los hay
  if (errores > 0) {
    console.log(`❌ ERRORES (${errores}):`);
    detalles
      .filter(d => d.status === 'ERROR' || d.status === 'ERROR_INESPERADO')
      .forEach((d, i) => {
        console.log(`   ${i + 1}. ${d.email}`);
        console.log(`      Error: ${d.error}`);
      });
    console.log('');
  }
  
  // Guardar reporte en archivo JSON
  const reportePath = path.join(__dirname, `../artifacts/clerk-migration-report-${Date.now()}.json`);
  const reporteCompleto = {
    fecha: new Date().toISOString(),
    estadisticas: {
      total: usuarios.length,
      actualizados,
      yaActualizados,
      noExistenEnClerk,
      errores
    },
    detalles
  };
  
  try {
    const fs = await import('fs/promises');
    await fs.mkdir(path.join(__dirname, '../artifacts'), { recursive: true });
    await fs.writeFile(reportePath, JSON.stringify(reporteCompleto, null, 2), 'utf-8');
    console.log(`📄 Reporte completo guardado en: ${reportePath}\n`);
  } catch (error) {
    console.warn(`⚠️  No se pudo guardar el reporte en archivo:`, error.message);
  }
  
  console.log('=====================================');
  console.log('✅ MIGRACIÓN COMPLETADA');
  console.log('=====================================\n');
  
  // Recomendaciones finales
  if (noExistenEnClerk > 0) {
    console.log('💡 RECOMENDACIONES:');
    console.log('   Los usuarios que no existen en Clerk necesitan:');
    console.log('   1. Registrarse de nuevo en la aplicación');
    console.log('   2. O ser invitados manualmente desde Clerk Dashboard\n');
  }
  
  if (actualizados > 0) {
    console.log('💡 SIGUIENTE PASO:');
    console.log('   Los usuarios actualizados ahora pueden:');
    console.log('   1. Hacer logout y login de nuevo');
    console.log('   2. Sus cuentas se sincronizarán automáticamente\n');
  }
  
  // Salir con código apropiado
  process.exit(errores > 0 ? 1 : 0);
}

// Ejecutar migración
console.log('\n');
migrateClerkIds()
  .catch(error => {
    console.error('\n❌ ERROR FATAL EN MIGRACIÓN:', error);
    process.exit(1);
  });
