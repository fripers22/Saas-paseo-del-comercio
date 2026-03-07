/**
 * API Route: /api/tiendas/[id]
 * 
 * Obtiene una tienda específica por ID con información completa
 * Usa Node-Cache para optimizar las consultas (TTL: 1 hora)
 */

import { createClient } from '@supabase/supabase-js';
import { getCachedStore, invalidateStoreCache } from '../../../backend/node-cache/dataCache.js';

// Cliente admin de Supabase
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

/**
 * Función interna para obtener datos de tienda desde Supabase
 */
async function fetchStoreFromDatabase(id) {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .select(`
      id,
      nombre_tienda,
      descripcion,
      direccion,
      email_contacto,
      telefono_contacto,
      redes_sociales,
      fecha_creacion,
      id_propietario,
      imagen_tienda!imagen_tienda_tienda_id_fkey (
        url_imagen,
        tipo_imagen,
        activa
      )
    `)
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    throw error;
  }

  // Obtener conteo de productos activos de la tienda
  const { count: productCount } = await supabaseAdmin
    .from('producto')
    .select('*', { count: 'exact', head: true })
    .eq('tienda_id', id)
    .eq('estado_producto', 'publicado');

  // Obtener horarios de la tienda
  const { data: horariosData } = await supabaseAdmin
    .from('horario')
    .select('dia_semana, apertura, cierre, cerrado')
    .eq('tienda_id', id)
    .order('dia_semana', { ascending: true });

  // Obtener etiquetas de la tienda
  const { data: etiquetasData } = await supabaseAdmin
    .from('etiqueta_tienda')
    .select('id, nombre, icono, color')
    .eq('tienda_id', id);

  // Mapear horarios: dia_semana (1-7) a índice (0-6) donde 0 es Lunes
  const businessDays = Array(7).fill(null).map((_, index) => {
    const diaNumero = index + 1; // 1 = Lunes, 7 = Domingo
    const horario = horariosData?.find(h => h.dia_semana === diaNumero);
    
    if (horario) {
      return {
        isOpen: !horario.cerrado,
        openTime: horario.apertura || '08:00',
        closeTime: horario.cierre || '22:00'
      };
    }
    
    // Si no hay horario definido, asumir cerrado
    return {
      isOpen: false,
      openTime: '00:00',
      closeTime: '00:00'
    };
  });

  // Obtener la primera imagen activa de tipo logo
  const logoImage = Array.isArray(data.imagen_tienda) 
    ? data.imagen_tienda.find(img => img.activa && img.tipo_imagen === 'logo')
    : data.imagen_tienda;

  const store = {
    id: data.id,
    nombre: data.nombre_tienda,
    name: data.nombre_tienda,
    descripcion: data.descripcion,
    description: data.descripcion,
    direccion: data.direccion,
    email: data.email_contacto,
    phone: data.telefono_contacto,
    redesSociales: data.redes_sociales,
    fechaCreacion: data.fecha_creacion,
    idPropietario: data.id_propietario,
    productCount: productCount || 0,
    logo: logoImage?.url_imagen || null,
    image: logoImage?.url_imagen || null,
    businessDays: businessDays,
    tags: etiquetasData || []
  };

  return store;
}

export default async function handler(req, res) {
  const { id: idString } = req.query;
  const id = parseInt(idString, 10); // Convertir a número

  if (!id || !idString) {
    return res.status(400).json({ error: 'ID de tienda requerido' });
  }

  // Manejar invalidación de cache (POST con ?invalidate=true)
  if (req.method === 'POST' && req.query.invalidate === 'true') {
    invalidateStoreCache(id);
    return res.status(200).json({ success: true, message: 'Cache invalidado' });
  }

  // Solo permitir GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Usar Node-Cache para obtener datos
    const { data: store, cacheStatus } = await getCachedStore(
      id,
      () => fetchStoreFromDatabase(id)
    );

    if (!store) {
      return res.status(404).json({ error: 'Tienda no encontrada' });
    }

    // Agregar headers para prevenir cache del navegador
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    return res.status(200).json({ 
      success: true,
      store,
      _cacheStatus: cacheStatus  // Para debugging (quitar en producción si quieres)
    });

  } catch (error) {
    console.error('Error en /api/tiendas/[id]:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
