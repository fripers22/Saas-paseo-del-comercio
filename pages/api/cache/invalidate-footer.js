const VALID_TYPES = ['contactos', 'redes', 'all'];

function buildInvalidatedPayload(type) {
  return {
    contactos: type === 'all' || type === 'contactos',
    redes: type === 'all' || type === 'redes',
    timestamp: new Date().toISOString(),
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'MÃ©todo no permitido', message: 'Solo se permite POST' });
  }

  const { type = 'all' } = req.body || {};
  if (!VALID_TYPES.includes(type)) {
    return res.status(400).json({ success: false, error: 'Tipo de cachÃ© invÃ¡lido', message: `Tipos vÃ¡lidos: ${VALID_TYPES.join(', ')}` });
  }

  try {
    return res.status(200).json({
      success: true,
      invalidated: buildInvalidatedPayload(type),
      message: `CachÃ© ${type} invalidado exitosamente`,
      note: 'La implementaciÃ³n real de limpieza ocurre en el cliente (localStorage)',
    });
  } catch (error) {
    console.error('âŒ Error en /api/cache/invalidate-footer:', error);
    return res.status(500).json({ success: false, error: 'Error al invalidar cachÃ©', message: 'No fue posible procesar la invalidaciÃ³n de cachÃ©' });
  }
}

