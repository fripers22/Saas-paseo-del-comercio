import { jwtDecode } from 'jwt-decode';
import { UsuarioModel, LegalVerificationModel } from '../../../../backend/supabase/models';
import { ROLES_IDS } from '../../../../backend/supabase/models/roles/Roles.model.js';

function extractClerkIdFromCookies(cookieHeader) {
  if (!cookieHeader) return null;

  const cookies = {};
  for (const cookie of cookieHeader.split(';')) {
    const [key, ...valueParts] = cookie.trim().split('=');
    const value = valueParts.join('=');
    if (key && value) cookies[key] = decodeURIComponent(value);
  }

  const jwtCandidates = [
    cookies.__clerk_db_jwt,
    cookies.__session,
    cookies.__clerk_session,
    cookies.__clerk,
  ].filter(Boolean);

  for (const jwtToken of jwtCandidates) {
    try {
      const parts = jwtToken.split('.');
      if (parts.length !== 3) continue;
      const decoded = jwtDecode(jwtToken);
      if (decoded?.sub) return decoded.sub;
    } catch {
      // ignore invalid token candidate
    }
  }

  return null;
}

async function requireAdminFromCookies(req, res) {
  const clerkId = extractClerkIdFromCookies(req.headers.cookie);
  if (!clerkId) {
    res.status(401).json({ success: false, error: 'No autenticado' });
    return null;
  }

  const usuario = await UsuarioModel.getUsuarioByClerkId(clerkId);
  if (!usuario || usuario.roles_id !== ROLES_IDS.ADMIN) {
    res.status(403).json({ success: false, error: 'Acceso denegado' });
    return null;
  }

  return usuario;
}

export default async function handler(req, res) {
  try {
    const adminUser = await requireAdminFromCookies(req, res);
    if (!adminUser) return;

    if (req.method === 'GET') {
      const estado = req.query.estado || undefined;
      const data = await LegalVerificationModel.listAll({ estado_verificacion: estado });
      return res.status(200).json({ success: true, data });
    }

    if (req.method === 'PATCH') {
      const { usuario_id, estado_verificacion, observaciones_admin } = req.body || {};

      if (!usuario_id || !estado_verificacion) {
        return res.status(400).json({ success: false, error: 'usuario_id y estado_verificacion son obligatorios' });
      }

      if (!Object.values(LegalVerificationModel.STATUS).includes(estado_verificacion)) {
        return res.status(400).json({ success: false, error: 'estado_verificacion inválido' });
      }

      const updated = await LegalVerificationModel.reviewByUsuarioId(Number(usuario_id), {
        estado_verificacion,
        observaciones_admin: String(observaciones_admin || ''),
        revisado_por_usuario_id: adminUser.id,
        fecha_revision: new Date().toISOString(),
      });

      return res.status(200).json({ success: true, data: updated });
    }

    return res.status(405).json({ success: false, error: 'Método no permitido' });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Error del servidor', message: error.message });
  }
}
