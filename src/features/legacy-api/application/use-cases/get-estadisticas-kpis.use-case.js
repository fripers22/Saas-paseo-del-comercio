import {
  findUserByClerkUserId,
  findOwnedStore,
  runStoreKpisRpc,
  getStoreInteractionsWithoutProduct,
  getStoreProductTotals,
  getStoreProductIds,
} from '@/features/legacy-api/infrastructure/repositories/estadisticas.repository.js';

function normalizeKpisRpcPayload(raw) {
  if (Array.isArray(raw) && raw.length > 0) return raw[0];
  return raw;
}

function buildFallbackKpis(products, extraInteractions) {
  const totals = (products || []).reduce((acc, product) => ({
    total_visualizaciones: acc.total_visualizaciones + (product.total_visualizaciones || 0),
    total_clicks_whatsapp: acc.total_clicks_whatsapp + (product.total_clicks_whatsapp || 0),
    total_compartidos: acc.total_compartidos + (product.total_compartidos || 0),
    total_clicks_instagram: acc.total_clicks_instagram + (product.total_clicks_instagram || 0),
    total_clicks_facebook: acc.total_clicks_facebook + (product.total_clicks_facebook || 0),
  }), {
    total_visualizaciones: 0,
    total_clicks_whatsapp: 0,
    total_compartidos: 0,
    total_clicks_instagram: 0,
    total_clicks_facebook: 0,
  });

  (extraInteractions || []).forEach((interaction) => {
    const type = interaction.tipo_interaccion?.toLowerCase();
    if (type === 'click_whatsapp') totals.total_clicks_whatsapp += 1;
    if (type === 'visualizacion') totals.total_visualizaciones += 1;
    if (type === 'compartido') totals.total_compartidos += 1;
    if (type === 'click_instagram') totals.total_clicks_instagram += 1;
    if (type === 'click_facebook') totals.total_clicks_facebook += 1;
  });

  const contactRate = totals.total_visualizaciones > 0
    ? Number.parseFloat(((totals.total_clicks_whatsapp / totals.total_visualizaciones) * 100).toFixed(2))
    : 0;

  return { ...totals, tasa_contacto: contactRate };
}

function buildLast30DaysRange() {
  const end = new Date().toISOString().split('T')[0];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);
  const start = startDate.toISOString().split('T')[0];
  return { start, end };
}

export async function getEstadisticasKpisUseCase({ clerkUserId, storeId }) {
  const user = await findUserByClerkUserId(clerkUserId);
  if (!user) return { status: 404, body: { error: 'Usuario no encontrado' } };

  const store = await findOwnedStore({ storeId, ownerId: user.id });
  if (!store) return { status: 403, body: { error: 'No tienes permiso para ver esta tienda' } };

  const { start, end } = buildLast30DaysRange();
  const rpcPayload = normalizeKpisRpcPayload(await runStoreKpisRpc({ storeId, startDate: start, endDate: end }));

  const hasUsefulTotals = rpcPayload && !(
    (rpcPayload.total_visualizaciones === 0 || rpcPayload.visualizaciones === 0) &&
    (rpcPayload.total_clicks_whatsapp === 0 || rpcPayload.clicks_whatsapp === 0) &&
    (rpcPayload.total_compartidos === 0 || rpcPayload.compartidos === 0)
  );

  if (hasUsefulTotals) {
    return { status: 200, body: { success: true, data: rpcPayload, fuente: 'estadisticas_diarias' } };
  }

  await getStoreProductIds(storeId);
  const products = await getStoreProductTotals(storeId);
  const extraInteractions = await getStoreInteractionsWithoutProduct(storeId);
  const fallback = buildFallbackKpis(products, extraInteractions);

  return { status: 200, body: { success: true, data: fallback, fuente: 'productos' } };
}

