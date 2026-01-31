/**
 * =========================================
 * API: Verificar si usuario es administrador
 * =========================================
 * Endpoint para que el frontend verifique permisos de admin
 * @route GET /api/usuarios/is-admin
 */

import { isAdmin } from "../_lib/auth-helpers.js";
import { requireAuth } from "../_middleware/auth.js";

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido',
      message: 'Solo se permite método GET'
    });
  }

  try {
    const esAdmin = await isAdmin(req);
    
    return res.status(200).json({
      success: true,
      isAdmin: esAdmin,
    });
  } catch (error) {
    console.error("❌ Error verificando admin:", error);
    return res.status(500).json({
      success: false,
      error: "Error del servidor",
      message: process.env.NODE_ENV === 'production' 
        ? 'Error al verificar permisos' 
        : error.message
    });
  }
}

export default requireAuth(handler);
