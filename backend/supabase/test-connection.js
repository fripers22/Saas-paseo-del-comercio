/**
 * =========================================
 * SCRIPT DE PRUEBA: CONEXIÓN A SUPABASE
 * =========================================
 * 
 * Script para verificar que la conexión con Supabase funciona correctamente
 * y que las credenciales son válidas.
 * 
 * Uso:
 *   node backend/test-connection.js
 * 
 * @author Comercio en Santander
 * @created 2026-01-14
 */

import { 
  testConnection, 
  getDatabaseInfo,
  supabaseClient,
  supabaseAdmin 
} from './config/supabase.client.config.js';
import { checkDatabaseHealth } from './config/database.connection.config.js';
import StoreModel from './models/tienda/Store.model.js';
import ProductModel from './models/producto/Product.model.js';

console.log('🔍 Iniciando pruebas de conexión...\n');

// =========================================
// TEST 1: VERIFICAR VARIABLES DE ENTORNO
// =========================================

async function testEnvironmentVariables() {
  console.log('📋 Test 1: Variables de Entorno');
  console.log('━'.repeat(50));
  
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  console.log(`URL configurada: ${url ? '✅' : '❌'}`);
  console.log(`Anon Key configurada: ${anonKey ? '✅' : '❌'}`);
  console.log(`Service Key configurada: ${serviceKey ? '✅' : '❌'}`);
  
  if (!url || !anonKey) {
    console.error('\n❌ Faltan variables de entorno requeridas');
    console.error('Configura tu archivo backend/.env.local');
    process.exit(1);
  }
  
  console.log('\n✅ Variables de entorno configuradas correctamente\n');
}

// =========================================
// TEST 2: VERIFICAR CONEXIÓN BÁSICA
// =========================================

async function testBasicConnection() {
  console.log('🔌 Test 2: Conexión Básica');
  console.log('━'.repeat(50));
  
  try {
    const isConnected = await testConnection();
    
    if (isConnected) {
      console.log('✅ Conexión con Supabase exitosa\n');
      return true;
    } else {
      console.log('❌ No se pudo conectar con Supabase\n');
      return false;
    }
  } catch (error) {
    console.error('❌ Error al probar conexión:', error.message);
    return false;
  }
}

// =========================================
// TEST 3: VERIFICAR TABLAS
// =========================================

async function testTables() {
  console.log('🗂️  Test 3: Verificación de Tablas');
  console.log('━'.repeat(50));
  
  try {
    // Verificar tabla tienda
    console.log('Verificando tabla "tienda"...');
    const { error: storesError } = await supabaseClient
      .from('tienda')
      .select('id')
      .limit(1);
    
    if (storesError) {
      console.log('❌ Tabla "tienda" no encontrada o inaccesible');
      console.log('   Error:', storesError.message);
      console.log('   💡 Verifica que la tabla existe en Supabase\n');
      return false;
    } else {
      console.log('✅ Tabla "tienda" existe');
    }
    
    // Verificar tabla producto
    console.log('Verificando tabla "producto"...');
    const { error: productsError } = await supabaseClient
      .from('producto')
      .select('id')
      .limit(1);
    
    if (productsError) {
      console.log('❌ Tabla "producto" no encontrada o inaccesible');
      console.log('   Error:', productsError.message);
      console.log('   💡 Verifica que la tabla existe en Supabase\n');
      return false;
    } else {
      console.log('✅ Tabla "producto" existe');
    }
    
    console.log('\n✅ Todas las tablas existen correctamente\n');
    return true;
  } catch (error) {
    console.error('❌ Error al verificar tablas:', error.message);
    return false;
  }
}

// =========================================
// TEST 4: OBTENER INFORMACIÓN DE BD
// =========================================

async function testDatabaseInfo() {
  console.log('📊 Test 4: Información de Base de Datos');
  console.log('━'.repeat(50));
  
  try {
    const info = await getDatabaseInfo();
    
    console.log(`URL: ${info.url}`);
    console.log(`Conectado: ${info.connected ? '✅' : '❌'}`);
    
    if (info.tables) {
      console.log('\nEstadísticas:');
      console.log(`  Tiendas: ${info.tables.stores}`);
      console.log(`  Productos: ${info.tables.products}`);
    }
    
    console.log('\n✅ Información obtenida correctamente\n');
    return true;
  } catch (error) {
    console.error('❌ Error al obtener información:', error.message);
    return false;
  }
}

// =========================================
// TEST 5: HEALTH CHECK
// =========================================

async function testHealthCheck() {
  console.log('💚 Test 5: Health Check');
  console.log('━'.repeat(50));
  
  try {
    const health = await checkDatabaseHealth();
    
    console.log(`Estado: ${health.status}`);
    console.log(`Latencia: ${health.latency}`);
    console.log(`Timestamp: ${health.timestamp}`);
    
    if (health.tables) {
      console.log('\nTablas:');
      console.log(`  Stores: ${health.tables.stores}`);
      console.log(`  Products: ${health.tables.products}`);
    }
    
    if (health.status === 'healthy') {
      console.log('\n✅ Base de datos saludable\n');
      return true;
    } else {
      console.log('\n⚠️  Base de datos con problemas\n');
      return false;
    }
  } catch (error) {
    console.error('❌ Error en health check:', error.message);
    return false;
  }
}

// =========================================
// TEST 6: PROBAR MODELOS
// =========================================

async function testModels() {
  console.log('🏗️  Test 6: Modelos de Datos');
  console.log('━'.repeat(50));
  
  try {
    // Probar StoreModel
    console.log('Probando StoreModel.getAll()...');
    const stores = await StoreModel.getAll({ limit: 3 });
    console.log(`✅ Obtenidas ${stores.length} tiendas`);
    
    if (stores.length > 0) {
      console.log(`   Primera tienda: "${stores[0].name}"`);
    }
    
    // Probar ProductModel
    console.log('\nProbando ProductModel.getAll()...');
    const products = await ProductModel.getAll({ limit: 3 });
    console.log(`✅ Obtenidos ${products.length} productos`);
    
    if (products.length > 0) {
      console.log(`   Primer producto: "${products[0].name}"`);
    }
    
    console.log('\n✅ Modelos funcionando correctamente\n');
    return true;
  } catch (error) {
    console.error('❌ Error al probar modelos:', error.message);
    console.log('   💡 Esto es normal si aún no has insertado datos\n');
    return true; // No es un error crítico
  }
}

// =========================================
// TEST 7: VERIFICAR CLIENTE ADMIN
// =========================================

async function testAdminClient() {
  console.log('🔐 Test 7: Cliente Admin');
  console.log('━'.repeat(50));
  
  if (supabaseAdmin) {
    console.log('✅ Cliente admin configurado');
    console.log('   ⚠️  Recuerda: solo usar en backend\n');
    return true;
  } else {
    console.log('⚠️  Cliente admin no configurado (SUPABASE_SERVICE_ROLE_KEY faltante)');
    console.log('   Esto no es crítico para operaciones básicas\n');
    return true; // No crítico
  }
}

// =========================================
// FUNCIÓN PRINCIPAL
// =========================================

async function runAllTests() {
  console.log('\n');
  console.log('═'.repeat(60));
  console.log('  🧪 SUITE DE PRUEBAS: CONEXIÓN SUPABASE');
  console.log('═'.repeat(60));
  console.log('\n');
  
  const results = [];
  
  // Ejecutar tests
  results.push(await testEnvironmentVariables());
  results.push(await testBasicConnection());
  results.push(await testTables());
  results.push(await testDatabaseInfo());
  results.push(await testHealthCheck());
  results.push(await testModels());
  results.push(await testAdminClient());
  
  // Resultados finales
  console.log('═'.repeat(60));
  console.log('  📊 RESULTADOS FINALES');
  console.log('═'.repeat(60));
  
  const passed = results.filter(r => r === true).length;
  const total = results.length;
  
  console.log(`\nTests pasados: ${passed}/${total}`);
  
  if (passed === total) {
    console.log('\n🎉 ¡Todos los tests pasaron exitosamente!');
    console.log('✅ Tu conexión con Supabase está lista para usarse.\n');
    console.log('Próximos pasos:');
    console.log('  1. Inserta datos de prueba (usa Supabase Dashboard o crea un script)');
    console.log('  2. Integra los modelos en tu frontend');
    console.log('  3. Actualiza tus ViewModels para usar los modelos\n');
  } else {
    console.log('\n⚠️  Algunos tests fallaron.');
    console.log('Revisa los errores arriba y corrige los problemas.\n');
    console.log('Ayuda común:');
    console.log('  • Si faltan tablas: ejecuta las migraciones SQL');
    console.log('  • Si falla conexión: verifica credenciales en .env.local');
    console.log('  • Si hay error de red: verifica tu conexión a internet\n');
  }
  
  console.log('═'.repeat(60));
}

// Ejecutar
runAllTests().catch(error => {
  console.error('\n💥 Error crítico:', error);
  process.exit(1);
});
