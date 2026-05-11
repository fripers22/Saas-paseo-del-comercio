import {
  findOwnedStoreByUserId,
  getStoreProductTotals,
  getStoreOwnerByLegacyClerkId,
} from '@/features/legacy-api/infrastructure/repositories/stats-kpis.repository.js';

function buildKpiResponse(productTotals) {
  const totals = productTotals.reduce(
    (acc, product) => ({
      visualizaciones: acc.visualizaciones + (product.total_visualizaciones || 0),
      clicks_whatsapp: acc.clicks_whatsapp + (product.total_clicks_whatsapp || 0),
      compartidos: acc.compartidos + (product.total_compartidos || 0),
    }),
    { visualizaciones: 0, clicks_whatsapp: 0, compartidos: 0 }
  );

  const tasaContacto = totals.visualizaciones > 0
    ? ((totals.clicks_whatsapp / totals.visualizaciones) * 100).toFixed(2)
    : 0;

  return [
    { id: 'visualizaciones', titulo: 'Visualizaciones', valor: totals.visualizaciones, icono: 'ðŸ‘ï¸', crecimiento: 0 },
    { id: 'contactos', titulo: 'Contactos WhatsApp', valor: totals.clicks_whatsapp, icono: 'ðŸ’¬', crecimiento: 0 },
    { id: 'compartidos', titulo: 'Compartidos', valor: totals.compartidos, icono: 'ðŸ”—', crecimiento: 0 },
    { id: 'tasa_contacto', titulo: 'Tasa de Contacto', valor: `${tasaContacto}%`, icono: 'ðŸ“Š', crecimiento: 0 },
  ];
}

export async function getStatsKpisUseCase({ clerkId, tiendaId }) {
  const owner = await getStoreOwnerByLegacyClerkId(clerkId);
  if (!owner) {
    return { status: 404, body: { success: false, error: 'Usuario no encontrado' } };
  }

  const store = await findOwnedStoreByUserId({ storeId: tiendaId, userId: owner.id });
  if (!store) {
    return { status: 403, body: { success: false, error: 'Sin permiso' } };
  }

  const totals = await getStoreProductTotals(tiendaId);
  return { status: 200, body: { success: true, data: buildKpiResponse(totals) } };
}

