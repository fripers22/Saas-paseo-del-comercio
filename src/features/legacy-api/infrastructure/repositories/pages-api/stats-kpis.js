/**
 * API STATS: KPIS 
 * Versión simplificada movida a /api/stats/kpis.js
 */

import { getAuth } from '@clerk/nextjs/server';
import { getStatsKpisUseCase } from '@/features/legacy-api/application/use-cases/get-stats-kpis.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { userId: clerkId } = getAuth(req);
    if (!clerkId) {
      return res.status(401).json({ success: false, error: 'No autenticado' });
    }

    const { tiendaId } = req.query;
    if (!tiendaId) {
      return res.status(400).json({ error: 'tiendaId requerido' });
    }
    const result = await getStatsKpisUseCase({ clerkId, tiendaId });
    return res.status(result.status).json(result.body);

  } catch (error) {
    console.error('❌ Error en KPIs:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
