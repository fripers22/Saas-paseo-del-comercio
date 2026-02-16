/**
 * GET /api/organizaciones/miembros/by-usuario?clerk_id={clerkId}
 * Obtiene todas las membresías de un usuario específico usando su Clerk ID
 */

import { supabaseAdmin } from '../../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      message: 'Método no permitido. Solo GET está soportado.'
    });
  }

  const { clerk_id, usuario_id } = req.query;
  const idToUse = clerk_id || usuario_id;

  // Validación de parámetros
  if (!idToUse) {
    return res.status(400).json({
      success: false,
      message: 'El parámetro clerk_id o usuario_id es requerido'
    });
  }

  try {
    console.log('🔍 [by-usuario] Buscando membresías para:', idToUse);
    
    // Si es un Clerk ID (inicia con user_), buscar primero el usuario en la BD
    let usuarioId = idToUse;
    
    if (idToUse.startsWith('user_')) {
      console.log('🔗 Resolviendo Clerk ID a usuario_id de BD...');
      const { data: usuario, error: userError } = await supabaseAdmin
        .from('usuario')
        .select('id')
        .eq('clerk_user_id', idToUse)
        .single();
      
      if (userError || !usuario) {
        console.log('⚠️ Usuario no encontrado en BD por Clerk ID:', idToUse);
        return res.status(200).json({
          success: true,
          data: [],
          count: 0,
          message: 'Usuario no encontrado en la base de datos'
        });
      }
      
      usuarioId = usuario.id;
      console.log('✅ Clerk ID resuelto a usuario_id:', usuarioId);
    }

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
      .eq('usuario_id', usuarioId)
      .order('fecha_invitacion', { ascending: false });

    if (error) {
      throw error;
    }

    console.log('👥 [by-usuario] Membresías encontradas para usuario', usuarioId, ':', data?.length || 0);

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
