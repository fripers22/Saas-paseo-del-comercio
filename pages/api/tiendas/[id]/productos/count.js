/**
 * API Route: /api/tiendas/[id]/productos/count
 * 
 * Obtiene el conteo de productos activos de una tienda específica
 */

import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { id: idString } = req.query;
  const id = parseInt(idString, 10); // Convertir a número

  if (!id || !idString) {
    return res.status(400).json({ error: 'ID de tienda requerido' });
  }

  try {
    const { count, error } = await supabaseAdmin
      .from('producto')
      .select('*', { count: 'exact', head: true })
      .eq('tienda_id', id)
      .eq('estado_producto', 'publicado');

    if (error) {
      console.error('Error al contar productos:', error);
      return res.status(500).json({ 
        error: 'Error al contar productos',
        details: error.message 
      });
    }

    return res.status(200).json({ 
      success: true,
      count: count || 0
    });

  } catch (error) {
    console.error('Error en /api/tiendas/[id]/productos/count:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
