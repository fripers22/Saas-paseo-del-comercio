import { jwtDecode } from 'jwt-decode';
import { getApiAuthUserUseCase, isApiAuthAdminUseCase } from './check-api-access.use-case.js';

function extractClerkIdFromCookies(cookieHeader) {
  if (!cookieHeader) return null;

  const cookies = {};
  cookieHeader.split(';').forEach((cookie) => {
    const [key, ...valueParts] = cookie.trim().split('=');
    if (key && valueParts.length) cookies[key] = decodeURIComponent(valueParts.join('='));
  });

  const jwtCandidates = [
    cookies.__clerk_db_jwt,
    cookies.__session,
    cookies.__clerk_session,
    cookies.__clerk
  ].filter(Boolean);

  for (const jwtToken of jwtCandidates) {
    try {
      if (jwtToken.split('.').length !== 3) continue;
      const decoded = jwtDecode(jwtToken);
      if (decoded.sub) return decoded.sub;
    } catch {
      continue;
    }
  }

  return null;
}

export async function checkAdminFromCookieUseCase(cookieHeader) {
  const clerkId = extractClerkIdFromCookies(cookieHeader);

  if (!clerkId) {
    return {
      statusCode: 401,
      body: {
        success: false,
        isAdmin: false,
        message: 'No autenticado - No se pudo extraer Clerk ID'
      }
    };
  }

  const usuario = await getApiAuthUserUseCase(clerkId);
  if (!usuario) {
    return {
      statusCode: 404,
      body: {
        success: false,
        isAdmin: false,
        message: 'Usuario no encontrado en BD',
        clerk_id: clerkId
      }
    };
  }

  const isAdmin = await isApiAuthAdminUseCase(clerkId);

  return {
    statusCode: 200,
    body: {
      success: true,
      isAdmin,
      usuario_roles_id: usuario.roles_id,
      usuario_id: usuario.id,
      usuario_nombre: usuario.nombre_completo,
      message: isAdmin ? 'Es administrador' : 'No es administrador'
    }
  };
}