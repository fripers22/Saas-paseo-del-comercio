/**
 * Script para insertar una tienda de prueba en Supabase
 */

import 'dotenv/config';
import { supabaseAdmin } from './config/supabase.client.config.js';

async function insertTestStore() {
  console.log('🏪 Insertando tienda de prueba...\n');

  try {
    // Primero verificar si ya existen tiendas
    const { data: existing, error: checkError } = await supabaseAdmin
      .from('tienda')
      .select('*');

    if (checkError) {
      console.error('❌ Error al verificar tiendas existentes:', checkError);
      return;
    }

    console.log(`📊 Tiendas existentes: ${existing.length}`);

    // Insertar tienda de prueba
    const testStore = {
      nombre_tienda: 'Tienda de Prueba',
      descripcion: 'Esta es una tienda de prueba para el sistema',
      id_propietario: 2, // Usuario propietario existente
      redes_sociales: {
        facebook: '',
        instagram: '',
        whatsapp: ''
      }
      // id_ubicacion es opcional (nullable)
    };

    const { data, error } = await supabaseAdmin
      .from('tienda')
      .insert([testStore])
      .select();

    if (error) {
      console.error('❌ Error al insertar tienda:', error);
      return;
    }

    console.log('✅ Tienda insertada exitosamente:');
    console.log(JSON.stringify(data, null, 2));

    // Verificar todas las tiendas ahora
    const { data: allStores, error: allError } = await supabaseAdmin
      .from('tienda')
      .select('*');

    if (allError) {
      console.error('❌ Error al verificar tiendas:', allError);
      return;
    }

    console.log('\n📋 Todas las tiendas en la base de datos:');
    console.log(JSON.stringify(allStores, null, 2));

  } catch (error) {
    console.error('❌ Error general:', error);
  }
}

insertTestStore();
