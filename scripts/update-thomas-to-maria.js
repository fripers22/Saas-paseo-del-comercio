/**
 * Script para actualizar miembro thomas a maria fernanda malagon perez
 * Conecta directamente a Supabase
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Faltan variables de entorno SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function updateMember() {
  try {
    console.log('🔍 Buscando miembro con nombre thomas...');
    
    // 1. Buscar el miembro
    const { data: miembros, error: searchError } = await supabase
      .from('equipo_marketing')
      .select('*')
      .ilike('nombre', '%thomas%');
    
    if (searchError) {
      throw new Error(`Error al buscar: ${searchError.message}`);
    }
    
    if (!miembros || miembros.length === 0) {
      console.log('❌ No se encontró miembro con nombre thomas');
      return;
    }
    
    const thomasMember = miembros[0];
    console.log(`✅ Encontrado: ${thomasMember.nombre} (ID: ${thomasMember.id})`);
    
    // 2. Actualizar el nombre
    const { data: updated, error: updateError } = await supabase
      .from('equipo_marketing')
      .update({
        nombre: 'Maria Fernanda Malagon Perez'
      })
      .eq('id', thomasMember.id)
      .select()
      .single();
    
    if (updateError) {
      throw new Error(`Error al actualizar: ${updateError.message}`);
    }
    
    console.log('✅ Miembro actualizado exitosamente:');
    console.log(`   De: ${thomasMember.nombre}`);
    console.log(`   A: ${updated.nombre}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

updateMember().then(() => {
  console.log('\n✨ Script completado');
  process.exit(0);
});
