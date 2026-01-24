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
  console.log('🔵 [API /api/tiendas/by-user] Método:', req.method);
  
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido' 
    });
  }

  try {
    const { clerkUserId } = req.query;
    console.log('🔍 [API] Buscando tiendas para clerkUserId:', clerkUserId);

    if (!clerkUserId) {
      console.warn('⚠️ [API] clerkUserId no proporcionado');
      return res.status(400).json({
        success: false,
        error: 'clerkUserId es requerido'
      });
    }

    const usuario = await getUsuarioByClerkId(clerkUserId);
    console.log('👤 [API] Usuario encontrado:', usuario ? `id=${usuario.id}` : 'NO ENCONTRADO');

    if (!usuario) {
      console.log('📭 [API] No hay usuario, retornando array vacío');
      return res.status(200).json({
        success: true,
        data: [],
        count: 0
      });
    }

    const { data: tiendas, error } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda, descripcion, fecha_creacion')
      .eq('id_propietario', usuario.id)
      .order('fecha_creacion', { ascending: false });

    if (error) {
      console.error('❌ [API] Error en query de tiendas:', error);
      throw error;
    }

    console.log(`✅ [API] Tiendas encontradas: ${tiendas?.length || 0}`, tiendas?.map(t => t.id));
    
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
