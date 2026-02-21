/**
 * Script para verificar imágenes de organizaciones en la BD
 * Verifica que tengan las 3 resoluciones (thumb, medium, large)
 */

import { supabaseAdmin } from '../backend/supabase/config/supabase.client.config.js';

async function verifyOrganizationImages() {
  console.log('🔍 Verificando imágenes de organizaciones...\n');

  try {
    // 1. Obtener todas las organizaciones
    const { data: orgs, error: orgsError } = await supabaseAdmin
      .from('organizacion')
      .select('id, nombre')
      .order('id', { ascending: true });

    if (orgsError) {
      console.error('❌ Error obteniendo organizaciones:', orgsError);
      return;
    }

    console.log(`📊 Total organizaciones: ${orgs.length}\n`);

    // 2. Para cada organización, verificar sus imágenes
    for (const org of orgs) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`🏢 Organización: ${org.nombre} (ID: ${org.id})`);
      console.log(`${'='.repeat(60)}`);

      const { data: images, error: imagesError } = await supabaseAdmin
        .from('imagen_organizacion')
        .select('*')
        .eq('organizacion_id', org.id);

      if (imagesError) {
        console.error('  ❌ Error obteniendo imágenes:', imagesError);
        continue;
      }

      if (!images || images.length === 0) {
        console.log('  ⚠️  No tiene imágenes registradas');
        continue;
      }

      console.log(`  📸 Total imágenes: ${images.length}`);

      images.forEach((img, index) => {
        console.log(`\n  Imagen ${index + 1}:`);
        console.log(`    - Tipo: ${img.tipo_imagen}`);
        console.log(`    - URL principal: ${img.url_imagen ? '✅' : '❌'}`);
        console.log(`    - url_thumb: ${img.url_thumb ? '✅' : '❌'}`);
        console.log(`    - url_medium: ${img.url_medium ? '✅' : '❌'}`);
        console.log(`    - url_large: ${img.url_large ? '✅' : '❌'}`);
        console.log(`    - variantes (JSONB): ${img.variantes ? '✅' : '❌'}`);

        // Mostrar URLs reales
        if (img.url_imagen) {
          console.log(`\n    URLs Reales:`);
          console.log(`      url_imagen: ${img.url_imagen.substring(0, 80)}${img.url_imagen.length > 80 ? '...' : ''}`);
          
          if (img.url_thumb) {
            console.log(`      url_thumb:  ${img.url_thumb.substring(0, 80)}${img.url_thumb.length > 80 ? '...' : ''}`);
          }
          if (img.url_medium) {
            console.log(`      url_medium: ${img.url_medium.substring(0, 80)}${img.url_medium.length > 80 ? '...' : ''}`);
          }
          if (img.url_large) {
            console.log(`      url_large:  ${img.url_large.substring(0, 80)}${img.url_large.length > 80 ? '...' : ''}`);
          }
        }

        // Verificar si es URL de Contabo
        const isContabo = img.url_imagen?.includes('usc1.contabostorage.com');
        console.log(`    - Es URL Contabo: ${isContabo ? '✅' : '❌'}`);

        // Verificar si tiene las 3 resoluciones
        const hasAllVariants = img.url_thumb && img.url_medium && img.url_large;
        if (hasAllVariants) {
          console.log(`    ✅ Tiene las 3 resoluciones`);
        } else {
          console.log(`    ⚠️  LE FALTAN VARIANTES:`);
          if (!img.url_thumb) console.log(`       - Falta url_thumb`);
          if (!img.url_medium) console.log(`       - Falta url_medium`);
          if (!img.url_large) console.log(`       - Falta url_large`);
        }
      });
    }

    console.log(`\n${'='.repeat(60)}`);
    console.log('✅ Verificación completada');
    console.log(`${'='.repeat(60)}\n`);

  } catch (error) {
    console.error('❌ Error en verificación:', error);
  }
}

// Ejecutar
verifyOrganizationImages()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  });
