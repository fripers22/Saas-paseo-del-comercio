import {
  findUserByClerkUserId,
  findOwnedStore,
  runTopProductsRpc,
  getTopProductsFallback,
} from '@/features/legacy-api/infrastructure/repositories/estadisticas.repository.js';

function buildLast30DaysRange() {
  const end = new Date().toISOString().split('T')[0];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);
  const start = startDate.toISOString().split('T')[0];
  return { start, end };
}

function mapTopProductsFallback(products, metric) {
  return (products || []).map((product) => ({
    producto_id: product.id,
    producto_nombre: product.nombre,
    valor_metrica: product[`total_${metric}`] || 0,
  }));
}

export async function getEstadisticasTopProductosUseCase({ clerkUserId, storeId, metric = 'visualizaciones', limit = 5 }) {
  const allowedMetrics = ['visualizaciones', 'clicks_whatsapp', 'compartidos'];
  if (!allowedMetrics.includes(metric)) {
    return { status: 400, body: { error: 'MÃ©trica invÃ¡lida' } };
  }

  const user = await findUserByClerkUserId(clerkUserId);
  if (!user) return { status: 404, body: { error: 'Usuario no encontrado' } };

  const store = await findOwnedStore({ storeId, ownerId: user.id });
  if (!store) return { status: 403, body: { error: 'No tienes permiso para ver esta tienda' } };

  const { start, end } = buildLast30DaysRange();
  const rpcData = await runTopProductsRpc({ storeId, metric, limit, startDate: start, endDate: end });

  if (Array.isArray(rpcData) && rpcData.length > 0) {
    return { status: 200, body: { success: true, data: rpcData, metrica: metric, fuente: 'estadisticas_diarias' } };
  }

  const fallbackProducts = await getTopProductsFallback({ storeId, metric, limit });
  return {
    status: 200,
    body: { success: true, data: mapTopProductsFallback(fallbackProducts, metric), metrica: metric, fuente: 'productos' },
  };
}

