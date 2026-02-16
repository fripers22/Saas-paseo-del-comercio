/**
 * Script de diagnóstico para verificar estadísticas
 */
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function diagnosticar() {
  console.log('\n📊 === DIAGNÓSTICO DE ESTADÍSTICAS ===\n');
  
  try {
    // 1. Verificar datos en tabla producto
    console.log('1️⃣  DATOS DE TABLA PRODUCTO:');
    const { data: productos, error: errorProductos } = await supabase
      .from('producto')
      .select('id, nombre, tienda_id, total_visualizaciones, total_clicks_whatsapp, total_compartidos, total_clicks_instagram, total_clicks_facebook')
      .limit(5);
    
    if (errorProductos) {
      console.error('❌ Error:', errorProductos.message);
    } else {
      console.log('Primeros 5 productos:');
      console.table(productos.map(p => ({
        id: p.id,
        nombre: p.nombre,
        tienda_id: p.tienda_id,
        visualizaciones: p.total_visualizaciones,
        whatsapp: p.total_clicks_whatsapp,
        compartidos: p.total_compartidos,
        instagram: p.total_clicks_instagram,
        facebook: p.total_clicks_facebook
      })));
    }

    // 2. Verificar datos en tabla tienda
    console.log('\n2️⃣  DATOS DE TABLA TIENDA:');
    const { data: tiendas, error: errorTiendas } = await supabase
      .from('tienda')
      .select('id, nombre, total_visitas, total_contactos_whatsapp, fecha_ultima_visita')
      .limit(5);
    
    if (errorTiendas) {
      console.error('❌ Error:', errorTiendas.message);
    } else {
      console.log('Primeras 5 tiendas:');
      console.table(tiendas.map(t => ({
        id: t.id,
        nombre: t.nombre,
        visitas: t.total_visitas,
        whatsapp: t.total_contactos_whatsapp,
        ultima_visita: t.fecha_ultima_visita
      })));
    }

    // 3. Verificar datos en tabla interaccion
    console.log('\n3️⃣  DATOS DE TABLA INTERACCION:');
    const { data: interacciones, error: errorInteracciones } = await supabase
      .from('interaccion')
      .select('id, tipo_interaccion, producto_id, tienda_id, created_at')
      .order('created_at', { ascending: false })
      .limit(20);
    
    if (errorInteracciones) {
      console.error('❌ Error:', errorInteracciones.message);
    } else {
      console.log(`Total de interacciones últimas 20: ${interacciones.length}`);
      const stats = {
        visualizacion: interacciones.filter(i => i.tipo_interaccion === 'visualizacion').length,
        click_whatsapp: interacciones.filter(i => i.tipo_interaccion === 'click_whatsapp').length,
        compartido: interacciones.filter(i => i.tipo_interaccion === 'compartido').length,
        click_instagram: interacciones.filter(i => i.tipo_interaccion === 'click_instagram').length,
        click_facebook: interacciones.filter(i => i.tipo_interaccion === 'click_facebook').length,
        visita_tienda: interacciones.filter(i => i.tipo_interaccion === 'visita_tienda').length
      };
      console.table(stats);
      console.log('\nÚltimas interacciones:');
      console.table(interacciones.slice(0, 10).map(i => ({
        tipo: i.tipo_interaccion,
        producto_id: i.producto_id,
        tienda_id: i.tienda_id,
        fecha: new Date(i.created_at).toLocaleString('es-ES')
      })));
    }

    // 4. Contar totales en tabla producto
    console.log('\n4️⃣  TOTALES AGREGADOS DE PRODUCTO:');
    const { data: agregados, error: errorAgregados } = await supabase
      .from('producto')
      .select('*', { count: 'exact' });
    
    if (!errorAgregados && agregados && agregados.length > 0) {
      const totales = agregados.reduce((acc, p) => ({
        visualizaciones: (acc.visualizaciones || 0) + (p.total_visualizaciones || 0),
        whatsapp: (acc.whatsapp || 0) + (p.total_clicks_whatsapp || 0),
        compartidos: (acc.compartidos || 0) + (p.total_compartidos || 0),
        instagram: (acc.instagram || 0) + (p.total_clicks_instagram || 0),
        facebook: (acc.facebook || 0) + (p.total_clicks_facebook || 0)
      }), {});
      
      console.log('Totales de TODOS los productos:');
      console.table(totales);
    }

    // 5. Verificar si existen triggers
    console.log('\n5️⃣  VERIFICAR TRIGGERS EN BD:');
    try {
      const { data: triggers, error: errorTriggers } = await supabase.rpc('get_triggers', {});
      if (errorTriggers) {
        console.log('⚠️  No se puede verificar triggers via RPC');
      } else {
        console.log('Triggers encontrados:', triggers?.length);
      }
    } catch (e) {
      console.log('⚠️  RPC get_triggers no existe');
    }

  } catch (error) {
    console.error('❌ Error general:', error);
  }
}

diagnosticar().then(() => {
  console.log('\n✅ Diagnóstico completado\n');
  process.exit(0);
});
