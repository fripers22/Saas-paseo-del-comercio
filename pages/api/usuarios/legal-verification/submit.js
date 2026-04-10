import { getAuth } from '@clerk/nextjs/server';
import { UsuarioModel, LegalVerificationModel } from '../../../../backend/supabase/models';
import { ROLES_IDS } from '../../../../backend/supabase/models/roles/Roles.model.js';

const REQUIRED_FIELDS = [
  'nombre_comercio',
  'tipo_documento',
  'numero_documento',
  'url_documento_identidad',
  'url_documento_camara_comercio',
  'url_documento_rut',
];

function validatePayload(body = {}) {
  const missing = REQUIRED_FIELDS.filter((field) => !body[field] || String(body[field]).trim() === '');
  if (missing.length > 0) {
    return `Faltan campos obligatorios: ${missing.join(', ')}`;
  }

  const urlFields = [
    'url_documento_identidad',
    'url_documento_camara_comercio',
    'url_documento_rut',
  ];

  for (const field of urlFields) {
    try {
      // eslint-disable-next-line no-new
      new URL(String(body[field]));
    } catch {
      return `El campo ${field} debe ser una URL válida`;
    }
  }

  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Método no permitido' });
  }

  try {
    const { userId: clerkUserId } = getAuth(req);
    if (!clerkUserId) {
      return res.status(401).json({ success: false, error: 'No autenticado' });
    }

    const validationError = validatePayload(req.body);
    if (validationError) {
      return res.status(400).json({ success: false, error: validationError });
    }

    const usuario = await UsuarioModel.getUsuarioByClerkId(clerkUserId);
    if (!usuario) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }

    // Si inicia verificación, debe quedar marcado como emprendedor para activar el flujo de revisión.
    if (usuario.roles_id !== ROLES_IDS.EMPRENDEDOR) {
      await UsuarioModel.updateUsuario(usuario.id, {
        roles_id: ROLES_IDS.EMPRENDEDOR,
      });
    }

    const payload = {
      usuario_id: usuario.id,
      clerk_user_id: clerkUserId,
      nombre_comercio: String(req.body.nombre_comercio).trim(),
      razon_social: String(req.body.razon_social || '').trim(),
      tipo_documento: String(req.body.tipo_documento).trim(),
      numero_documento: String(req.body.numero_documento).trim(),
      numero_registro_camara: String(req.body.numero_registro_camara || '').trim(),
      url_documento_identidad: String(req.body.url_documento_identidad).trim(),
      url_documento_camara_comercio: String(req.body.url_documento_camara_comercio).trim(),
      url_documento_rut: String(req.body.url_documento_rut).trim(),
      estado_verificacion: LegalVerificationModel.STATUS.PENDIENTE,
      observaciones_admin: null,
      revisado_por_usuario_id: null,
      fecha_revision: null,
    };

    const saved = await LegalVerificationModel.createOrUpdate(payload);

    return res.status(200).json({
      success: true,
      message: 'Documentación enviada correctamente. Será revisada por un administrador.',
      data: saved,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Error del servidor', message: error.message });
  }
}
