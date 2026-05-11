/**
 * Simula exactamente lo que hace el dashboard:
 * 1. Obtiene tiendaId del usuario
 * 2. Llama a /api/estadisticas/kpis con ese tiendaId
 * 3. Retorna lo que ve el dashboard
 */

import { getAuth } from '@clerk/nextjs/server';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    console.log(`\n🎨 SIMULANDO FLUJO DEL DASHBOARD`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Clerk ID: ${clerkId}`);

    // PASO 1: Obtener tiendas del usuario (como lo hace el dashboard)
    console.log(`\n1️⃣ Llamando a /api/tiendas/by-user...`);
    const tiendasResponse = await fetch(
      `http://localhost:3000/api/tiendas/by-user?clerkUserId=${clerkId}`,
      { headers: { cookie: req.headers.cookie || '' } }
    );

    const tiendasData = await tiendasResponse.json();
    console.log(`✅ Respuesta:`, tiendasData);

    if (!tiendasData.success || !tiendasData.data || tiendasData.data.length === 0) {
      return res.status(500).json({
        success: false,
        error: 'No se pudieron obtener tiendas'
      });
    }

    const tienda = tiendasData.data[0];
    const tiendaId = tienda.id;

    console.log(`\n2️⃣ Tienda seleccionada: ${tiendaId} (${tienda.nombre_tienda})`);
    console.log(`   Tipo: ${typeof tiendaId} - Valor: "${tiendaId}"`);

    // PASO 2: Obtener KPIs (como lo hace el dashboard)
    console.log(`\n3️⃣ Llamando a /api/estadisticas/kpis?tiendaId=${tiendaId}...`);
    const kpisResponse = await fetch(
      `http://localhost:3000/api/estadisticas/kpis?tiendaId=${tiendaId}`,
      { 
        headers: { 
          cookie: req.headers.cookie || '',
          'Content-Type': 'application/json'
        }
      }
    );

    const kpisData = await kpisResponse.json();
    console.log(`Status: ${kpisResponse.status}`);
    console.log(`✅ Respuesta:`, kpisData);

    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    return res.status(200).json({
      success: true,
      simulacion: {
        paso1_tiendas: {
          endpoint: '/api/tiendas/by-user',
          respuesta: tiendasData
        },
        paso2_tienda_seleccionada: {
          id: tiendaId,
          nombre: tienda.nombre_tienda,
          tipo_id: typeof tiendaId
        },
        paso3_kpis: {
          endpoint: '/api/estadisticas/kpis',
          tiendaId_enviado: tiendaId,
          status_code: kpisResponse.status,
          respuesta: kpisData
        },
        analisis: {
          tienda_obtenida: tiendaId > 0,
          kpis_con_datos: kpisData?.data?.total_visualizaciones > 0 || kpisData?.error !== undefined,
          problema: kpisData?.error ? `Error en KPIs: ${kpisData.error}` : (kpisData?.data?.total_visualizaciones === 0 ? 'KPIs retorna ceros' : 'Datos OK')
        }
      }
    });

  } catch (error) {
    console.error('❌ Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
}
