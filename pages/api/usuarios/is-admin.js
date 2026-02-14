/**
 * =========================================
 * API: Verificar si usuario es administrador
 * =========================================
 * Endpoint para que el frontend verifique permisos de admin
 * @route GET /api/usuarios/is-admin
 * 
 * NOTA: Este endpoint NO usa middleware requireAuth porque Clerk
 * tiene problemas procesando cookies desde el cliente.
 * En su lugar, extrae manualmente el Clerk ID de las cookies.
 */

import { UsuarioModel } from "../../../backend/supabase/models/index.js";
import { jwtDecode } from "jwt-decode";

/**
 * Extrae el Clerk ID de las cookies JWT
 * @param {string} cookieHeader - Header de cookies
 * @returns {string|null} Clerk ID o null si no se encuentra
 */
function extractClerkIdFromCookies(cookieHeader) {
  if (!cookieHeader) {
    return null;
  }
  
  // Parsear todas las cookies
  const cookies = {};
  const cookieParts = cookieHeader.split(';');
  
  for (const cookie of cookieParts) {
    const [key, ...valueParts] = cookie.trim().split('=');
    const value = valueParts.join('='); // Re-unir en caso de '=' en el valor
    if (key && value) {
      cookies[key] = decodeURIComponent(value);
    }
  }

  // Intentar con diferentes cookies de Clerk
  const jwtCandidates = [
    cookies['__clerk_db_jwt'],
    cookies['__session'],
    cookies['__clerk_session'],
    cookies['__clerk'],
  ].filter(Boolean);

  for (const jwtToken of jwtCandidates) {
    try {
      // Verificar que tenga 3 partes
      const parts = jwtToken.split('.');
      if (parts.length !== 3) {
        continue;
      }

      // Decodificar sin verificar firma
      const decoded = jwtDecode(jwtToken);

      // El Clerk ID está en el campo 'sub'
      if (decoded.sub) {
        return decoded.sub;
      }
    } catch (error) {
      continue;
    }
  }

  return null;
}

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido',
      message: 'Solo GET permitido'
    });
  }

  try {
    // Extraer Clerk ID manualmente de las cookies
    const clerkId = extractClerkIdFromCookies(req.headers.cookie);

    if (!clerkId) {
      return res.status(401).json({
        success: false,
        isAdmin: false,
        message: 'No autenticado - No se pudo extraer Clerk ID'
      });
    }

    // Buscar usuario en BD
    const usuario = await UsuarioModel.getUsuarioByClerkId(clerkId);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        isAdmin: false,
        message: 'Usuario no encontrado en BD',
        clerk_id: clerkId
      });
    }

    // Verificar admin
    const esAdmin = usuario.roles_id === 4;

    return res.status(200).json({
      success: true,
      isAdmin: esAdmin,
      usuario_roles_id: usuario.roles_id,
      usuario_id: usuario.id,
      usuario_nombre: usuario.nombre_completo,
      message: esAdmin ? 'Es administrador' : 'No es administrador'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error del servidor',
      message: error.message
    });
  }
}

export default handler;
