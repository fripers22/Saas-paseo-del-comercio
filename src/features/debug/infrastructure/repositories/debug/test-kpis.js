/**
 * Test simple para el endpoint de KPIs
 * Simula exactamente lo que hace el dashboard
 */

import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    console.log(`\n🔍 TEST KPIs - Buscando tienda para clerk user: ${clerkId}`);

    // Obtener el usuario
    const { data: usuario } = await supabaseAdmin
      .from('usuario')
      .select('id, nombre, clerk_user_id')
      .eq('clerk_user_id', clerkId)
      .single();

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado en BD' });
    }

    console.log(`✅ Usuario encontrado: ${usuario.nombre} (ID: ${usuario.id})`);

    // Obtener tiendas del usuario
    const { data: tiendas, error: errorTiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre, id_propietario')
      .eq('id_propietario', usuario.id);

    console.log(`📦 Tiendas encontradas para este usuario: ${tiendas?.length || 0}`);

    if (!tiendas || tiendas.length === 0) {
      // Fallback: buscar ANY tienda para diagnosticar
      console.log(`⚠️  No hay tiendas con id_propietario = ${usuario.id}`);
      console.log(`   Buscando CUALQUIER tienda para test...`);
      
      const { data: anythingTienda } = await supabaseAdmin
        .from('tienda')
        .select('id, nombre, id_propietario')
        .limit(1);

      if (!anythingTienda || anythingTienda.length === 0) {
        return res.status(404).json({
          error: 'No hay tiendas en la BD',
          diagnostico: {
            usuario_id: usuario.id,
            usuario_nombre: usuario.nombre,
            tiendas_del_usuario: 0,
            tiendas_totales: 0
          }
        });
      }

      return res.status(200).json({
        success: false,
        error: 'El usuario NO tiene tiendas asociadas',
        diagnostico: {
          usuario: {
            id: usuario.id,
            nombre: usuario.nombre,
            clerk_user_id: clerkId
          },
          tiendas_del_usuario: 0,
          tiendas_disponibles: anythingTienda.length,
          primera_tienda_disponible: anythingTienda[0],
          nota: `El usuario tiene ID ${usuario.id} pero las tiendas tienen id_propietario diferente. Verifica que la tienda se creó correctamente.`
        }
      });
    }

    const tiendaId = tiendas[0].id;
    const tiendaNombre = tiendas[0].nombre;

    console.log(`\n✅ Usando tienda: ${tiendaNombre} (ID: ${tiendaId})`);

    // 1. Obtener productos de la tienda
    const { data: productos, error: errorProductos } = await supabaseAdmin
      .from('producto')
      .select('id, nombre, total_visualizaciones, total_clicks_whatsapp, total_compartidos')
      .eq('tienda_id', tiendaId);

    console.log(`\n📦 Productos encontrados: ${productos?.length || 0}`);

    if (productos && productos.length > 0) {
      console.log('Primeros 3:');
      productos.slice(0, 3).forEach(p => {
        console.log(`  - ${p.nombre}: vis=${p.total_visualizaciones}, wa=${p.total_clicks_whatsapp}, comp=${p.total_compartidos}`);
      });
    }

    // 2. Calcular totales
    const totales = (productos || []).reduce((acc, prod) => ({
      total_visualizaciones: acc.total_visualizaciones + (prod.total_visualizaciones || 0),
      total_clicks_whatsapp: acc.total_clicks_whatsapp + (prod.total_clicks_whatsapp || 0),
      total_compartidos: acc.total_compartidos + (prod.total_compartidos || 0)
    }), {
      total_visualizaciones: 0,
      total_clicks_whatsapp: 0,
      total_compartidos: 0
    });

    console.log(`\n📊 Totales calculados:`, totales);

    // 3. Calcular tasa
    const tasa = totales.total_visualizaciones > 0
      ? ((totales.total_clicks_whatsapp / totales.total_visualizaciones) * 100).toFixed(2)
      : 0;

    console.log(`\n💯 Tasa de contacto: ${tasa}%`);

    return res.status(200).json({
      success: true,
      test: {
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          clerk_id: clerkId
        },
        tienda: {
          id: tiendaId,
          nombre: tiendaNombre
        },
        productos_count: productos?.length || 0,
        totales: { ...totales, tasa_contacto: parseFloat(tasa) },
        formato_respuesta: {
          success: true,
          data: { ...totales, tasa_contacto: parseFloat(tasa) },
          fuente: 'test-simple'
        }
      }
    });

  } catch (error) {
    console.error('❌ Error en test-kpis:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
