import { getAuth } from '@clerk/nextjs/server';
import { UsuarioModel, RolesModel, LegalVerificationModel } from '../../../../backend/supabase/models';
import { ROLES_IDS } from '../../../../backend/supabase/models/roles/Roles.model.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Método no permitido' });
  }

  try {
    const { userId: clerkUserId } = getAuth(req);
    if (!clerkUserId) {
      return res.status(401).json({ success: false, error: 'No autenticado' });
    }

    const usuario = await UsuarioModel.getUsuarioByClerkId(clerkUserId);
    if (!usuario) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }

    const verificacion = await LegalVerificationModel.getByUsuarioId(usuario.id);
    const rolInfo = usuario.roles_id ? await RolesModel.getRolById(usuario.roles_id) : null;

    const isAdmin = usuario.roles_id === ROLES_IDS.ADMIN;
    const isEntrepreneur = usuario.roles_id === ROLES_IDS.EMPRENDEDOR;
    const hasVerificationRequest = Boolean(verificacion);
    const estado = verificacion?.estado_verificacion || 'sin_solicitud';
    const isInEntrepreneurFlow = !isAdmin && (isEntrepreneur || hasVerificationRequest);

    const canAccessEntrepreneurFeatures = isAdmin
      || !isInEntrepreneurFlow
      || estado === LegalVerificationModel.STATUS.APROBADO;

    return res.status(200).json({
      success: true,
      data: {
        usuario_id: usuario.id,
        clerk_user_id: clerkUserId,
        roles_id: usuario.roles_id,
        rol: rolInfo?.rol || 'cliente',
        is_admin: isAdmin,
        is_entrepreneur: isEntrepreneur,
        is_in_entrepreneur_flow: isInEntrepreneurFlow,
        estado_verificacion: estado,
        can_access_entrepreneur_features: canAccessEntrepreneurFeatures,
        verificacion: verificacion || null,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Error del servidor', message: error.message });
  }
}
