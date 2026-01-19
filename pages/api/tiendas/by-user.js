/**
 * =========================================
 * API ROUTE: /api/tiendas/by-user
 * =========================================
 * 
 * Obtiene las tiendas de un usuario por su Clerk ID
 * 
 * @method GET
 * @query clerkUserId - ID de Clerk del usuario
 */

import { getUsuarioByClerkId } from '../../../backend/supabase/models/usuario/Usuario.model.js';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido' 
    });
  }

  try {
    const { clerkUserId } = req.query;

    if (!clerkUserId) {
      return res.status(400).json({
        success: false,
        error: 'clerkUserId es requerido'
      });
    }

    console.log('🔍 [API /api/tiendas/by-user] Buscando usuario con Clerk ID:', clerkUserId);

    // Obtener usuario por Clerk ID
    const usuario = await getUsuarioByClerkId(clerkUserId);

    if (!usuario) {
      console.warn('⚠️ Usuario no encontrado con Clerk ID:', clerkUserId);
      return res.status(200).json({
        success: true,
        data: [],
        count: 0
      });
    }

    console.log('✅ Usuario encontrado, ID:', usuario.id);

    // Obtener tiendas del usuario
    const { data: tiendas, error } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda, descripcion, fecha_creacion')
      .eq('id_propietario', usuario.id)
      .order('fecha_creacion', { ascending: false });

    if (error) {
      throw error;
    }

    console.log('✅ Tiendas encontradas:', tiendas.length);

    return res.status(200).json({
      success: true,
      data: tiendas || [],
      count: tiendas?.length || 0
    });

  } catch (error) {
    console.error('❌ Error en /api/tiendas/by-user:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error al obtener tiendas del usuario',
      message: error.message
    });
  }
}
