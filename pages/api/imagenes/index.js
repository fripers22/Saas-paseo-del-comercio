/**
 * API Route: /api/imagenes
 * Obtiene las imágenes de una tienda
 */

import { getImagenesByTienda } from '../../../backend/supabase/models/imagenes/ImagenTienda.model.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { tiendaId } = req.query;

    if (!tiendaId) {
      return res.status(400).json({ error: 'tiendaId es requerido' });
    }

    const imagenes = await getImagenesByTienda(parseInt(tiendaId));
    
    return res.status(200).json({
      success: true,
      imagenes
    });
  } catch (error) {
    console.error('❌ Error en /api/imagenes:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error al obtener imágenes',
      details: error.message
    });
  }
}
