import { getAuth } from '@clerk/nextjs/server';
import { getEstadisticasKpisUseCase } from '@/features/legacy-api/application/use-cases/get-estadisticas-kpis.use-case.js';
import logger from '@/lib/logger';

const log = logger.child('api:estadisticas:kpis');

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const inicio = Date.now();

  try {
    const { userId: clerkId } = getAuth(req);
    if (!clerkId) {
      return res.status(401).json({ success: false, error: 'No autenticado' });
    }

    const { tiendaId } = req.query;
    if (!tiendaId) {
      return res.status(400).json({ error: 'tiendaId requerido' });
    }

    const result = await getEstadisticasKpisUseCase({
      clerkUserId: clerkId,
      storeId: tiendaId,
    });

    return res.status(result.status).json(result.body);

  } catch (error) {
    log('error', 'Error interno no controlado', {
      error: error.message,
    });
    return res.status(500).json({ error: 'Error interno del servidor' });
  } finally {
    log('info', 'Fin de request', {
      duracionMs: Date.now() - inicio
    });
  }
}


