import { getAuth } from '@clerk/nextjs/server';
import { getEstadisticasHistoricoUseCase } from '@/features/legacy-api/application/use-cases/get-estadisticas-historico.use-case.js';

export default async function handler(req, res) {
  const requestId = `historico-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inicioRequest = Date.now();
  const log = (nivel, mensaje, extra = {}) => {
    const payload = { requestId, method: req.method, url: req.url, ...extra };
    if (nivel === 'error') return console.error(`âŒ [API/estadisticas/historico] ${mensaje}`, payload);
    if (nivel === 'warn') return console.warn(`âš ï¸ [API/estadisticas/historico] ${mensaje}`, payload);
    return console.log(`â„¹ï¸ [API/estadisticas/historico] ${mensaje}`, payload);
  };

  res.setHeader('X-Debug-Request-Id', requestId);

  if (req.method !== 'GET') {
    log('warn', 'MÃ©todo no permitido');
    return res.status(405).json({ error: 'MÃ©todo no permitido' });
  }

  try {
    // Validar autenticaciÃ³n
    const { userId: clerkId } = getAuth(req);
    const cookieHeader = req.headers?.cookie || '';

    log('info', 'Inicio request histÃ³rico', {
      clerkId: clerkId || null,
      tiendaId: req.query?.tiendaId || null,
      periodo: req.query?.periodo || null,
      fechaInicio: req.query?.fechaInicio || null,
      fechaFin: req.query?.fechaFin || null,
      hasCookieHeader: cookieHeader.length > 0
    });
    
    if (!clerkId) {
      log('warn', 'Request sin sesiÃ³n de Clerk');
      return res.status(401).json({ error: 'No autenticado' });
    }

    const { tiendaId, fechaInicio, fechaFin, periodo } = req.query;
    
    if (!tiendaId) {
      log('warn', 'Falta tiendaId en query');
      return res.status(400).json({ error: 'tiendaId es requerido' });
    }

    const result = await getEstadisticasHistoricoUseCase({
      clerkUserId: clerkId,
      storeId: tiendaId,
      period: periodo,
      startDate: fechaInicio,
      endDate: fechaFin,
    });

    return res.status(result.status).json(result.body);

  } catch (error) {
    log('error', 'Error interno no controlado', {
      error: error.message,
      details: undefined
    });
    return res.status(500).json({ error: 'Error interno del servidor' });
  } finally {
    log('info', 'Fin de request', {
      duracionMs: Date.now() - inicioRequest
    });
  }
}


