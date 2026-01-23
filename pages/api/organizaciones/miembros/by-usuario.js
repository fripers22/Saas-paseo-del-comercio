/**
 * GET /api/organizaciones/miembros/by-usuario?usuario_id={id}
 * Obtiene todas las membresías de un usuario específico
 */

import { supabaseAdmin } from '../../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      message: 'Método no permitido. Solo GET está soportado.'
    });
  }

  const { usuario_id } = req.query;

  // Validación de parámetros
  if (!usuario_id) {
    return res.status(400).json({
      success: false,
      message: 'El parámetro usuario_id es requerido'
    });
  }

  try {
    // Buscar todas las membresías del usuario
    const { data, error } = await supabaseAdmin
      .from('miembros_organizacion')
      .select(`
        id,
        organizacion_id,
        usuario_id,
        email,
        nombre,
        rol_id,
        estado,
        fecha_invitacion,
        fecha_aceptacion,
        invitado_por
      `)
      .eq('usuario_id', usuario_id)
      .order('fecha_invitacion', { ascending: false });

    if (error) {
      throw error;
    }

    console.log('👥 [by-usuario] Membresías encontradas para usuario', usuario_id, ':', data?.length || 0);

    return res.status(200).json({
      success: true,
      data: data || [],
      count: data?.length || 0
    });

  } catch (error) {
    console.error('❌ [by-usuario] Error al obtener membresías:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener las membresías del usuario',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
