/**
 * API STATS: KPIS 
 * Versión simplificada movida a /api/stats/kpis.js
 */

import { getAuth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { userId: clerkId } = getAuth(req);
    if (!clerkId) {
      return res.status(401).json({ success: false, error: 'No autenticado' });
    }

    const { tiendaId } = req.query;
    if (!tiendaId) {
      return res.status(400).json({ error: 'tiendaId requerido' });
    }

    // Verificar usuario
    const { data: usuario } = await supabase
      .from('usuario')
      .select('id')
      .eq('clerk_id', clerkId)
      .single();

    if (!usuario) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }

    // Verificar tienda
    const { data: tienda } = await supabase
      .from('tienda')
      .select('id')
      .eq('id', tiendaId)
      .eq('id_propietario', usuario.id)
      .single();

    if (!tienda) {
      return res.status(403).json({ success: false, error: 'Sin permiso' });
    }

    // Obtener totales de productos
    const { data: productos } = await supabase
      .from('producto')
      .select('total_visualizaciones, total_clicks_whatsapp, total_compartidos')
      .eq('tienda_id', tiendaId);

    const totales = (productos || []).reduce(
      (acc, p) => ({
        visualizaciones: acc.visualizaciones + (p.total_visualizaciones || 0),
        clicks_whatsapp: acc.clicks_whatsapp + (p.total_clicks_whatsapp || 0),
        compartidos: acc.compartidos + (p.total_compartidos || 0)
      }),
      { visualizaciones: 0, clicks_whatsapp: 0, compartidos: 0 }
    );

    const tasaContacto = totales.visualizaciones > 0
      ? ((totales.clicks_whatsapp / totales.visualizaciones) * 100).toFixed(2)
      : 0;

    const kpis = [
      { id: 'visualizaciones', titulo: 'Visualizaciones', valor: totales.visualizaciones, icono: '👁️', crecimiento: 0 },
      { id: 'contactos', titulo: 'Contactos WhatsApp', valor: totales.clicks_whatsapp, icono: '💬', crecimiento: 0 },
      { id: 'compartidos', titulo: 'Compartidos', valor: totales.compartidos, icono: '🔗', crecimiento: 0 },
      { id: 'tasa_contacto', titulo: 'Tasa de Contacto', valor: `${tasaContacto}%`, icono: '📊', crecimiento: 0 }
    ];

    return res.status(200).json({ success: true, data: kpis });

  } catch (error) {
    console.error('❌ Error en KPIs:', error);
    return res.status(500).json({ error: 'Error interno', details: error.message });
  }
}
