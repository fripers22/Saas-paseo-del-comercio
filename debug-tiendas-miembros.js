/**
 * Script de debug para verificar la relación entre miembros y tiendas
 * 
 * Ejecutar con: node debug-tiendas-miembros.js
 */

import { supabaseAdmin } from './backend/supabase/config/supabase.client.config.js';

async function debugTiendasMiembros() {
  try {
    console.log('🔍 Iniciando debug de tiendas de miembros...\n');

    // 1. Obtener todas las organizaciones
    const { data: organizaciones, error: errorOrg } = await supabaseAdmin
      .from('organizacion')
      .select('id, nombre, anfitrion_id');

    if (errorOrg) {
      console.error('❌ Error al obtener organizaciones:', errorOrg);
      return;
    }

    console.log(`📋 Organizaciones encontradas: ${organizaciones?.length || 0}\n`);

    for (const org of organizaciones || []) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`🏢 Organización: ${org.nombre} (ID: ${org.id})`);
      console.log(`${'='.repeat(60)}\n`);

      // 2. Obtener miembros de la organización
      const { data: miembros, error: errorMiembros } = await supabaseAdmin
        .from('miembros_organizacion')
        .select('id, usuario_id, nombre, email, estado')
        .eq('organizacion_id', org.id);

      if (errorMiembros) {
        console.error('❌ Error al obtener miembros:', errorMiembros);
        continue;
      }

      console.log(`👥 Miembros totales: ${miembros?.length || 0}`);
      const miembrosActivos = miembros?.filter(m => m.estado === 'activo') || [];
      const miembrosPendientes = miembros?.filter(m => m.estado === 'pendiente') || [];
      const miembrosRechazados = miembros?.filter(m => m.estado === 'rechazado') || [];
      console.log(`✅ Miembros activos: ${miembrosActivos.length}`);
      console.log(`⏳ Miembros pendientes: ${miembrosPendientes.length}`);
      console.log(`❌ Miembros rechazados: ${miembrosRechazados.length}\n`);

      // 3. Revisar TODOS los miembros (no solo activos)
      for (const miembro of miembros || []) {
        console.log(`   👤 Miembro: ${miembro.nombre} (${miembro.email})`);
        console.log(`      - ID Miembro: ${miembro.id}`);
        console.log(`      - Estado: ${miembro.estado}`);
        console.log(`      - Usuario ID: ${miembro.usuario_id || 'NO ASIGNADO ⚠️'}`);

        if (!miembro.usuario_id) {
          console.log(`      ⚠️ PROBLEMA: Este miembro NO tiene usuario_id asignado`);
          console.log(`      → Las tiendas no se pueden buscar sin usuario_id\n`);
          continue;
        }

        // Buscar tiendas del usuario
        const { data: tiendas, error: errorTiendas } = await supabaseAdmin
          .from('tienda')
          .select(`
            id,
            nombre_tienda,
            id_propietario,
            imagen_tienda!tienda_id (
              url_imagen,
              tipo_imagen,
              activa
            )
          `)
          .eq('id_propietario', miembro.usuario_id);

        if (errorTiendas) {
          console.error(`      ❌ Error al buscar tiendas:`, errorTiendas);
          continue;
        }

        console.log(`      🏪 Tiendas encontradas: ${tiendas?.length || 0}`);

        if (tiendas && tiendas.length > 0) {
          for (const tienda of tiendas) {
            const logo = Array.isArray(tienda.imagen_tienda)
              ? tienda.imagen_tienda.find(img => img.activa && img.tipo_imagen === 'logo')
              : null;
            
            console.log(`         - ${tienda.nombre_tienda} (ID: ${tienda.id})`);
            console.log(`           Logo: ${logo ? '✓ Sí' : '✗ No'} ${logo?.url_imagen || ''}`);
          }
        } else {
          console.log(`         ⚠️ Este usuario no tiene tiendas registradas`);
        }
        console.log('');
      }
    }

    console.log('\n✅ Debug completado\n');

  } catch (error) {
    console.error('❌ Error general:', error);
  } finally {
    process.exit(0);
  }
}

// Ejecutar el debug
debugTiendasMiembros();
