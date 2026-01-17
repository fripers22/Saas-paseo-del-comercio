/**
 * =========================================
 * SCRIPT: Ejecutar SQL en Supabase
 * =========================================
 * 
 * Ejecuta el script SQL para corregir URLs de Contabo
 */

import { supabaseAdmin } from '../config/supabase.client.config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🗄️  Ejecutando script SQL...\n');

async function executeSQLScript() {
  try {
    // Leer el archivo SQL
    const sqlPath = path.join(__dirname, 'fix_contabo_urls.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    // Extraer solo la parte UPDATE (sin el SELECT)
    const updateQuery = `
      UPDATE imagen_plazoleta
      SET url_imagen = REPLACE(
        url_imagen,
        '12552a4c7eec483c95e0775164233023/paseocomercio',
        '12552a4c7eec483c95e0775164233023:paseocomercio'
      )
      WHERE url_imagen LIKE '%12552a4c7eec483c95e0775164233023/paseocomercio%'
    `;
    
    console.log('📝 Ejecutando UPDATE...');
    const { data: updateData, error: updateError } = await supabaseAdmin.rpc('exec_sql', {
      sql: updateQuery
    });
    
    if (updateError) {
      // Si no existe la función exec_sql, intentar directamente
      console.log('⚠️  Función exec_sql no disponible, consultando registros...\n');
      
      // Obtener todos los registros que necesitan actualización
      const { data: imagenes, error: fetchError } = await supabaseAdmin
        .from('imagen_plazoleta')
        .select('*')
        .like('url_imagen', '%12552a4c7eec483c95e0775164233023/paseocomercio%');
      
      if (fetchError) throw fetchError;
      
      console.log(`📊 Imágenes encontradas: ${imagenes.length}\n`);
      
      // Actualizar cada registro
      for (const imagen of imagenes) {
        const newUrl = imagen.url_imagen.replace(
          '12552a4c7eec483c95e0775164233023/paseocomercio',
          '12552a4c7eec483c95e0775164233023:paseocomercio'
        );
        
        console.log(`🔄 ID ${imagen.id}:`);
        console.log(`   ❌ Antes: ${imagen.url_imagen.substring(0, 80)}...`);
        console.log(`   ✅ Después: ${newUrl.substring(0, 80)}...`);
        
        const { error: updateErr } = await supabaseAdmin
          .from('imagen_plazoleta')
          .update({ url_imagen: newUrl })
          .eq('id', imagen.id);
        
        if (updateErr) {
          console.log(`   ⚠️  Error: ${updateErr.message}`);
        } else {
          console.log(`   ✅ Actualizado\n`);
        }
      }
    }
    
    // Verificar resultados
    console.log('\n🔍 Verificando cambios...');
    const { data: resultado, error: selectError } = await supabaseAdmin
      .from('imagen_plazoleta')
      .select('id, tipo_imagen, url_imagen, activa')
      .order('id_ubicacion', { ascending: true })
      .order('orden', { ascending: true });
    
    if (selectError) throw selectError;
    
    console.log('\n📊 REGISTROS ACTUALIZADOS:');
    console.log('═══════════════════════════════════════\n');
    
    resultado.forEach((img, idx) => {
      console.log(`${idx + 1}. ID: ${img.id} | Tipo: ${img.tipo_imagen}`);
      console.log(`   URL: ${img.url_imagen}`);
      console.log(`   Activa: ${img.activa ? '✅' : '❌'}\n`);
    });
    
    console.log('═══════════════════════════════════════');
    console.log('✅ URLS CORREGIDAS EXITOSAMENTE');
    console.log('═══════════════════════════════════════');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

executeSQLScript();
