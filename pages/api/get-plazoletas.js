/**
 * API Route: Get Plazoletas
 * Devuelve los IDs de plazoletas disponibles
 */

import { supabaseAdmin } from '../../backend/supabase/config/supabase.client.config';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Método no permitido' });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('plazoleta')
      .select('id, nombre')
      .order('id');

    if (error) throw error;

    return res.status(200).json({
      success: true,
      ids: data.map(p => p.id),
      plazoletas: data
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
