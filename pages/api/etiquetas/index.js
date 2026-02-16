/**
 * API Route: /api/etiquetas
 * Obtiene las etiquetas de una tienda
 */

import { getEtiquetasByTienda } from '../../../backend/supabase/models/etiquetas/EtiquetaTienda.model.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { tiendaId } = req.query;

    if (!tiendaId) {
      return res.status(400).json({ error: 'tiendaId es requerido' });
    }

    const etiquetas = await getEtiquetasByTienda(parseInt(tiendaId));
    
    return res.status(200).json({
      success: true,
      etiquetas
    });
  } catch (error) {
    console.error('❌ Error en /api/etiquetas:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error al obtener etiquetas',
      details: error.message
    });
  }
}
