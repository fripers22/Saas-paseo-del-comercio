/**
 * API Endpoint: Rechazar invitación de organización
 * PUT /api/miembros/[id]/rechazar
 */

import { getAuth } from "@clerk/nextjs/server";
import {
  getMiembroById,
  rechazarInvitacion,
  ESTADO_MIEMBRO,
} from "../../../../backend/supabase/models/organizacion/MiembroOrganizacion.model.js";
import {
  crearNotificacion,
  TIPOS_NOTIFICACION,
  TIPOS_REFERENCIA,
} from "../../../../backend/supabase/models/notificacion/Notificacion.model.js";
import { supabaseAdmin } from "../../../../backend/supabase/config/supabase.client.config.js";

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const { id: miembroId } = req.query;

    // Verificar autenticación
    const { userId: clerkUserId } = getAuth(req);
    if (!clerkUserId) {
      return res.status(401).json({ error: "No autenticado" });
    }

    // Obtener usuario desde la base de datos
    const { data: usuarioData, error: usuarioError } = await supabaseAdmin
      .from("usuario")
      .select("id")
      .eq("clerk_user_id", clerkUserId)
      .single();

    if (usuarioError || !usuarioData) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const usuarioId = usuarioData.id;

    // Obtener el miembro
    const miembro = await getMiembroById(miembroId);
    if (!miembro) {
      return res.status(404).json({ error: "Invitación no encontrada" });
    }

    // Verificar que el usuario es el destinatario
    if (miembro.usuario_id !== usuarioId) {
      return res
        .status(403)
        .json({ error: "No tienes permisos para rechazar esta invitación" });
    }

    // Verificar que la invitación está pendiente
    if (miembro.estado !== ESTADO_MIEMBRO.PENDIENTE) {
      return res
        .status(400)
        .json({ error: "Esta invitación ya fue procesada" });
    }

    // Rechazar invitación
    const miembroActualizado = await rechazarInvitacion(miembroId);

    // Obtener datos de la organización y el anfitrión
    const { data: organizacion } = await supabaseAdmin
      .from("organizacion")
      .select("nombre, usuario_id")
      .eq("id", miembro.organizacion_id)
      .single();

    console.log(
      "🔔 [RECHAZAR INVITACIÓN] Creando notificación para el anfitrión:",
      {
        anfitrion_id: organizacion?.usuario_id,
        miembro_nombre: miembro.nombre,
        organizacion_nombre: organizacion?.nombre,
      },
    );

    // Crear notificación para el anfitrión de la organización
    if (organizacion?.usuario_id) {
      await crearNotificacion({
        remitente_id: usuarioId, // El que rechazó
        destinatario_id: organizacion.usuario_id, // Anfitrión de la organización
        tipo: TIPOS_NOTIFICACION.RECHAZO_INVITACION,
        asunto: `${miembro.nombre} rechazó tu invitación`,
        mensaje: `${miembro.nombre} ha rechazado unirse a ${organizacion?.nombre || "tu organización"}.`,
        referencia_id: miembroId,
        referencia_tipo: TIPOS_REFERENCIA.MIEMBRO_ORGANIZACION,
        metadata: JSON.stringify({
          organizacion_id: miembro.organizacion_id,
          miembro_id: miembroId,
          organizacion_nombre: organizacion?.nombre,
          accion: "rechazar",
        }),
      });

      console.log("✅ [RECHAZAR INVITACIÓN] Notificación creada exitosamente");
    }

    return res.status(200).json({
      mensaje: "Invitación rechazada",
      miembro: miembroActualizado,
    });
  } catch (error) {
    console.error("❌ Error al rechazar invitación:", error);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
}
