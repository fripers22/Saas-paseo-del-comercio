/**
 * =========================================
 * API ROUTE: INVALIDATE FOOTER CACHE
 * =========================================
 * 
 * Endpoint centralizado para invalidar caché del footer
 * (contactos y redes sociales). Útil para:
 * - Sincronización multi-tab
 * - Forzar refetch de datos
 * - Debugging
 * 
 * @route POST /api/cache/invalidate-footer
 * @body {type: 'contactos' | 'redes' | 'all'}
 * @returns {Object} Confirmación de invalidación
 * @author Comercio en Santander
 * @created 2026-02-13
 */

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método POST
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido',
      message: 'Solo se permite POST',
    });
  }

  try {
    const { type = 'all' } = req.body;

    // Log para debugging
    console.log(`📝 [Cache Invalidation] Type: ${type}`);

    // Validar tipo de caché
    const validTypes = ['contactos', 'redes', 'all'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de caché inválido',
        message: `Tipos válidos: ${validTypes.join(', ')}`,
      });
    }

    // La invalidación real ocurre en el cliente
    // Este endpoint simplemente confirma el tipo y proporciona logging
    const invalidatedCaches = {
      contactos: type === 'all' || type === 'contactos',
      redes: type === 'all' || type === 'redes',
      timestamp: new Date().toISOString(),
    };

    return res.status(200).json({
      success: true,
      invalidated: invalidatedCaches,
      message: `Caché ${type} invalidado exitosamente`,
      note: 'La implementación real de limpieza ocurre en el cliente (localStorage)',
    });
  } catch (error) {
    console.error('❌ Error en /api/cache/invalidate-footer:', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Error al invalidar caché',
      message: 'No fue posible procesar la invalidación de caché',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
}
