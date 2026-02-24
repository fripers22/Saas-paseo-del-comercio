/**
 * API Route: Verificar Límite de Tiendas
 * GET /api/tiendas/check-limit?clerkUserId=xxx
 */

import { countStoresByPropietario } from '../../../backend/supabase/models/tienda/Store.model.js';
import { getUsuarioByAuthId } from '../../../backend/supabase/models/usuario/Usuario.model.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { clerkUserId, firebaseUserId, authUserId, authProvider } = req.query;

    if (!clerkUserId && !firebaseUserId && !authUserId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Se requiere clerkUserId, firebaseUserId o authUserId' 
      });
    }

    // Obtener el ID numérico del usuario
    const usuario = await getUsuarioByAuthId({
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider,
    });
    
    if (!usuario) {
      return res.status(404).json({ 
        success: false, 
        error: 'Usuario no encontrado' 
      });
    }

    // Contar tiendas del usuario
    const tiendasCount = await countStoresByPropietario(usuario.id);
    const maxAllowed = 1;
    const canCreate = tiendasCount < maxAllowed;

    return res.status(200).json({
      success: true,
      canCreate,
      currentCount: tiendasCount,
      maxAllowed,
      message: canCreate 
        ? 'Puedes crear una tienda' 
        : 'Has alcanzado el límite de tiendas'
    });

  } catch (error) {
    console.error('❌ Error al verificar límite de tiendas:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
