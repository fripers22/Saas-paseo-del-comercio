/**
 * GET /api/organizaciones/by-anfitrion?anfitrion_id={id}
 * Verifica si un usuario es propietario de alguna organización
 */

import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      message: 'Método no permitido. Solo GET está soportado.'
    });
  }

  const { anfitrion_id } = req.query;

  // Validación de parámetros
  if (!anfitrion_id) {
    return res.status(400).json({
      success: false,
      message: 'El parámetro anfitrion_id es requerido'
    });
  }

  try {
    console.log('🔍 [by-anfitrion] Buscando organización para anfitrión:', anfitrion_id);
    
    // Buscar organización por anfitrión
    const { data, error } = await supabaseAdmin
      .from('organizacion')
      .select(`
        id,
        nombre,
        descripcion,
        anfitrion_id,
        tipo_organizacion,
        fecha_creacion
      `)
      .eq('anfitrion_id', anfitrion_id)
      .maybeSingle();

    if (error) {
      console.error('❌ [by-anfitrion] Error al buscar organización:', error);
      throw error;
    }

    if (!data) {
      console.log('⚠️ [by-anfitrion] No se encontró organización para este anfitrión');
      return res.status(200).json({
        success: false,
        data: null,
        message: 'No se encontró organización para este usuario'
      });
    }

    console.log('✅ [by-anfitrion] Organización encontrada:', data.nombre);

    return res.status(200).json({
      success: true,
      data: data,
      message: 'Organización encontrada'
    });

  } catch (error) {
    console.error('❌ [by-anfitrion] Error al verificar organización:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al verificar la organización del usuario',
      error: error.message
    });
  }
}
