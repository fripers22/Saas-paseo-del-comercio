/**
 * API Route: /api/horarios
 * Obtiene los horarios de una tienda
 */

import { getHorariosByTienda } from '../../../backend/supabase/models/horario/Horario.model.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { tiendaId } = req.query;

    if (!tiendaId) {
      return res.status(400).json({ error: 'tiendaId es requerido' });
    }

    const horarios = await getHorariosByTienda(parseInt(tiendaId));
    
    return res.status(200).json({
      success: true,
      horarios
    });
  } catch (error) {
    console.error('❌ Error en /api/horarios:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error al obtener horarios',
      details: error.message
    });
  }
}
