/**
 * Verifica las fechas que está usando el servidor y el dashboard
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

    console.log(`\n📅 DIAGNÓSTICO DE FECHAS`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    // Fecha actual del servidor
    const ahora = new Date();
    const hoy = ahora.toISOString().split('T')[0];
    const timestamp = ahora.getTime();
    const zona = Intl.DateTimeFormat().resolvedOptions().timeZone;

    console.log(`📍 Servidor:`);
    console.log(`   Hora actual: ${ahora.toISOString()}`);
    console.log(`   Fecha ISO: ${hoy}`);
    console.log(`   Zona horaria: ${zona}`);
    console.log(`   Timestamp: ${timestamp}`);

    // Hace 30 días
    const hace30 = new Date();
    hace30.setDate(hace30.getDate() - 30);
    const inicio30 = hace30.toISOString().split('T')[0];

    console.log(`\n📊 Rango últimos 30 días:`);
    console.log(`   Desde: ${inicio30}`);
    console.log(`   Hasta: ${hoy}`);
    console.log(`   Total días: ${(new Date(hoy) - new Date(inicio30)) / (1000 * 60 * 60 * 24) + 1}`);

    // Simular lo que hace el endpoint getEstadisticasPorRango
    const params = new URLSearchParams({
      tiendaId: 73,
      periodo: '30d'
    });

    const response = await fetch(`http://localhost:3000/api/estadisticas/historico?${params}`, {
      headers: { cookie: req.headers.cookie || '' }
    });

    const data = await response.json();

    console.log(`\n🔄 API /estadisticas/historico:`);
    console.log(`   Status: ${response.status}`);
    console.log(`   Rango solicitado: ${data.periodo?.inicio} → ${data.periodo?.fin}`);
    console.log(`   Registros retornados: ${data.data?.length || 0}`);
    
    if (data.data && data.data.length > 0) {
      console.log(`   Primer registro: ${data.data[0].fecha}`);
      console.log(`   Último registro: ${data.data[data.data.length - 1].fecha}`);
    }

    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    return res.status(200).json({
      success: true,
      servidor: {
        fecha_iso: hoy,
        timestamp,
        zona_horaria: zona,
        hora_completa: ahora.toISOString()
      },
      rango_30d: {
        desde: inicio30,
        hasta: hoy,
        total_dias: Math.ceil((new Date(hoy) - new Date(inicio30)) / (1000 * 60 * 60 * 24)) + 1
      },
      api_historico: {
        status: response.status,
        rango: data.periodo,
        registros: data.data?.length || 0,
        primer_registro: data.data?.[0]?.fecha,
        ultimo_registro: data.data?.[data.data.length - 1]?.fecha,
        fuente: data.fuente
      },
      analisis: {
        problema_potencial: data.periodo?.fin !== hoy ? `API retorna hasta ${data.periodo?.fin}, pero hoy es ${hoy}` : '✅ Fechas correctas'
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
