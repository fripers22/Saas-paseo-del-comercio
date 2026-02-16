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

import { getUsuarioByClerkId } from '../lib/getUsuarioByClerkId.js';
import { createClient } from '@supabase/supabase-js';

// Crear cliente admin localmente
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
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido' 
    });
  }

  try {
    const { clerkUserId } = req.query;
    console.log(`🔍 [API/tiendas/by-user] Buscando tiendas para clerkUserId: ${clerkUserId}`);

    if (!clerkUserId) {
      return res.status(400).json({
        success: false,
        error: 'clerkUserId es requerido'
      });
    }

    // Paso 1: Obtener usuario por Clerk ID
    console.log(`📝 [API/tiendas/by-user] Paso 1: Llamando getUsuarioByClerkId...`);
    let usuario;
    try {
      usuario = await getUsuarioByClerkId(clerkUserId);
      console.log(`✅ [API/tiendas/by-user] Usuario encontrado:`, usuario?.id ? `ID=${usuario.id}` : 'NULL');
    } catch (userError) {
      console.error(`❌ [API/tiendas/by-user] Error al obtener usuario:`, userError.message);
      throw new Error(`Error al obtener usuario: ${userError.message}`);
    }

    if (!usuario) {
      console.log(`⚠️ [API/tiendas/by-user] Usuario no encontrado en BD`);
      return res.status(200).json({
        success: true,
        data: [],
        count: 0,
        message: 'Usuario no encontrado en base de datos'
      });
    }

    // Paso 2: Obtener tiendas del usuario
    console.log(`📝 [API/tiendas/by-user] Paso 2: Consultando tiendas para usuario ID ${usuario.id}...`);
    let tiendas, error;
    try {
      const result = await supabaseAdmin
        .from('tienda')
        .select('*')
        .eq('id_propietario', usuario.id)
        .order('fecha_creacion', { ascending: false });
      
      tiendas = result.data;
      error = result.error;
      
      if (error) {
        console.error(`❌ [API/tiendas/by-user] Error en Supabase query:`, error.message);
        throw error;
      }
      console.log(`✅ [API/tiendas/by-user] ${tiendas?.length || 0} tiendas encontradas`);
    } catch (queryError) {
      console.error(`❌ [API/tiendas/by-user] Error al consultar tiendas:`, queryError.message);
      throw new Error(`Error al consultar tiendas: ${queryError.message}`);
    }
    
    // Agregar headers para prevenir cache del navegador
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    return res.status(200).json({
      success: true,
      data: tiendas || [],
      count: tiendas?.length || 0
    });

  } catch (error) {
    console.error('❌ [API/tiendas/by-user] Error general:', error.message);
    console.error('Stack:', error.stack);
    
    return res.status(500).json({
      success: false,
      error: 'Error al obtener tiendas del usuario',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
