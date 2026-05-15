import {
  findUserByClerkUserId,
  findOwnedStore,
  runHistoricoRpc,
  getStoreProductIds,
  getInteractionsInRange,
} from '@/features/legacy-api/infrastructure/repositories/estadisticas.repository.js';

function parsePeriod(period) {
  const end = new Date().toISOString().split('T')[0];
  const startDate = new Date();
  if (period === '7d') startDate.setDate(startDate.getDate() - 7);
  else if (period === '90d') startDate.setDate(startDate.getDate() - 90);
  else startDate.setDate(startDate.getDate() - 30);
  return { start: startDate.toISOString().split('T')[0], end };
}

function buildDateRange({ period, startDate, endDate }) {
  if (period && !startDate && !endDate) return parsePeriod(period);
  return { start: startDate, end: endDate || new Date().toISOString().split('T')[0] };
}

function buildFallbackHistorico(interactions, startDate, endDate) {
  const grouped = {};
  for (const interaction of interactions || []) {
    const date = interaction.fecha_creacion?.split('T')[0];
    if (!date) continue;
    if (!grouped[date]) {
      grouped[date] = {
        fecha: date,
        visualizaciones: 0,
        clicks_whatsapp: 0,
        compartidos: 0,
        clicks_instagram: 0,
        clicks_facebook: 0,
      };
    }

    const type = interaction.tipo_interaccion?.toLowerCase();
    if (type === 'visualizacion') grouped[date].visualizaciones += 1;
    if (type === 'click_whatsapp') grouped[date].clicks_whatsapp += 1;
    if (type === 'compartido') grouped[date].compartidos += 1;
    if (type === 'click_instagram') grouped[date].clicks_instagram += 1;
    if (type === 'click_facebook') grouped[date].clicks_facebook += 1;
  }

  const result = [];
  const currentDate = new Date(startDate);
  const endDateObj = new Date(endDate);

  while (currentDate <= endDateObj) {
    const date = currentDate.toISOString().split('T')[0];
    result.push(grouped[date] || {
      fecha: date,
      visualizaciones: 0,
      clicks_whatsapp: 0,
      compartidos: 0,
      clicks_instagram: 0,
      clicks_facebook: 0,
    });
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return result;
}

export async function getEstadisticasHistoricoUseCase({ clerkUserId, storeId, period, startDate, endDate }) {
  const user = await findUserByClerkUserId(clerkUserId);
  if (!user) return { status: 404, body: { error: 'Usuario no encontrado' } };

  const store = await findOwnedStore({ storeId, ownerId: user.id });
  if (!store) return { status: 403, body: { error: 'No tienes permiso para ver esta tienda' } };

  const range = buildDateRange({ period, startDate, endDate });
  if (!range.start) return { status: 400, body: { error: 'fechaInicio o periodo es requerido' } };

  const rpcData = await runHistoricoRpc({ storeId, startDate: range.start, endDate: range.end });
  if (Array.isArray(rpcData) && rpcData.length > 0) {
    return {
      status: 200,
      body: { success: true, data: rpcData, periodo: { inicio: range.start, fin: range.end }, fuente: 'estadisticas_diarias' },
    };
  }

  const productIds = await getStoreProductIds(storeId);
  const interactions = await getInteractionsInRange({
    storeId,
    productIds,
    startDate: range.start,
    endDate: range.end,
  });

  return {
    status: 200,
    body: {
      success: true,
      data: buildFallbackHistorico(interactions, range.start, range.end),
      periodo: { inicio: range.start, fin: range.end },
      fuente: 'interacciones',
    },
  };
}

