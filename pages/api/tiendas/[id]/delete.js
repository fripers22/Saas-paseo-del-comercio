/**
 * API Route: /api/tiendas/[id]/delete
 *
 * Elimina una tienda y todos sus datos relacionados
 * - Productos asociados
 * - Horarios
 * - Etiquetas
 * - Imágenes (BD y Contabo S3)
 * - Registro de la tienda
 *
 * Invalida el cache de tienda y productos después de eliminar
 */

import { createClient } from "@supabase/supabase-js";
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getUsuarioByClerkId } from "../../lib/getUsuarioByClerkId.js";
import {
  invalidateStoreCache,
  invalidateStoreProductsCache,
} from "../../../../backend/node-cache/dataCache.js";
import { invalidateImages } from "../../../../backend/cache/contaboImageCache.js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

// Cliente S3 de Contabo
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-central-1",
  endpoint: process.env.S3_ENDPOINT_URL || "https://usc1.contabostorage.com",
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    return res
      .status(405)
      .json({ success: false, error: "Método no permitido" });
  }

  const { id: idString } = req.query;
  const id = parseInt(idString, 10); // Convertir de string a número
  let { userId } = req.body; // Puede ser string (Clerk/Supabase) o numérico

  console.log("🔴 [DELETE] Iniciando eliminación de tienda");
  console.log("🔴 [DELETE] idString (raw):", idString, "Tipo:", typeof idString);
  console.log("🔴 [DELETE] id (parseInt):", id, "Tipo:", typeof id, "IsNaN:", isNaN(id));
  console.log("🔴 [DELETE] userId (body):", userId, "Tipo:", typeof userId);

  if (!id || !idString || isNaN(id)) {
    console.error("❌ [DELETE] Validación fallida - ID inválido");
    return res
      .status(400)
      .json({ success: false, error: "ID de tienda requerido" });
  }

  if (!userId) {
    return res
      .status(400)
      .json({ success: false, error: "ID de usuario requerido" });
  }

  let userIdNumeric = userId;
  if (typeof userId === "string" && userId.startsWith("user_")) {
    try {
      const usuario = await getUsuarioByClerkId(userId);
      if (!usuario) {
        return res
          .status(403)
          .json({ success: false, error: "Usuario no encontrado" });
      }
      userIdNumeric = usuario.id;
    } catch (error) {
      return res
        .status(500)
        .json({
          success: false,
          error: "Error buscando usuario",
          details: error.message,
        });
    }
  }

  try {
    // 1. Verificar que la tienda pertenece al usuario
    console.log("🔴 [DELETE] Buscando tienda con ID:", id);
    const { data: tienda, error: tiendaError } = await supabaseAdmin
      .from("tienda")
      .select("id, id_propietario, nombre_tienda")
      .eq("id", id)
      .single();

    console.log("🔴 [DELETE] Resultado de búsqueda - tienda:", tienda, "error:", tiendaError);

    if (tiendaError || !tienda) {
      console.error("❌ [DELETE] Tienda no encontrada - tiendaError:", tiendaError?.message);
      return res
        .status(404)
        .json({ success: false, error: "Tienda no encontrada" });
    }

    if (tienda.id_propietario !== Number(userIdNumeric)) {
      return res
        .status(403)
        .json({
          success: false,
          error: "No tienes permisos para eliminar esta tienda",
        });
    }

    // 2. Eliminar imágenes de Contabo S3 y registros de BD
    console.log("🖼️ [DEBUG] Eliminando imágenes...");
    const { data: imagenes } = await supabaseAdmin
      .from("imagen_tienda")
      .select("*")
      .eq("tienda_id", id);

    console.log("🟢 [DEBUG] Imágenes encontradas:", imagenes?.length || 0);

    if (imagenes && imagenes.length > 0) {
      for (const imagen of imagenes) {
        try {
          // Extraer bucket y key de la URL
          const urlParts = imagen.url_imagen.split("/");
          const tenantAndBucket = urlParts[3];
          const [, bucketName] = tenantAndBucket.split(":");
          const key = urlParts.slice(4).join("/");

          // Eliminar de Contabo
          const deleteCommand = new DeleteObjectCommand({
            Bucket: bucketName,
            Key: key,
          });
          await s3Client.send(deleteCommand);
        } catch (error) {
          // Continuar con las demás
        }
      }

      // Eliminar registros de imágenes de la BD
      await supabaseAdmin.from("imagen_tienda").delete().eq("tienda_id", id);
    }

    // 3. Eliminar productos asociados
    const { error: productosError } = await supabaseAdmin
      .from("producto")
      .delete()
      .eq("tienda_id", id);

    // 4. Eliminar horarios
    const { error: horariosError } = await supabaseAdmin
      .from("horario")
      .delete()
      .eq("tienda_id", id);

    // 5. Eliminar etiquetas
    const { error: etiquetasError } = await supabaseAdmin
      .from("etiqueta_tienda")
      .delete()
      .eq("tienda_id", id);

    // 6. Eliminar estadísticas históricas de la tienda
    const { error: estadisticasError } = await supabaseAdmin
      .from("estadisticas_diarias")
      .delete()
      .eq("tienda_id", id);

    // 7. Eliminar miembros de la tienda
    const { error: miembrosError } = await supabaseAdmin
      .from("miembros_tienda")
      .delete()
      .eq("tienda_id", id);

    // 8. Eliminar registro de la tienda
    const { error: deleteTiendaError } = await supabaseAdmin
      .from("tienda")
      .delete()
      .eq("id", id);

    if (deleteTiendaError) {
      return res.status(500).json({
        success: false,
        error: "Error al eliminar la tienda",
        details: deleteTiendaError.message,
      });
    }

    // ✅ INVALIDAR CACHE: La tienda ha sido eliminada
    invalidateStoreCache(id);
    invalidateStoreProductsCache(id);
    console.log(
      `✅ [CACHE INVALIDATE] Tienda #${id} y sus productos invalidados`,
    );

    // ✅ Invalidar cache de imágenes de la tienda eliminada
    try {
      const imagesToInvalidate = [];
      if (tienda?.logo_url) imagesToInvalidate.push(tienda.logo_url);
      if (tienda?.imagen_portada_url)
        imagesToInvalidate.push(tienda.imagen_portada_url);

      if (imagesToInvalidate.length > 0) {
        invalidateImages(imagesToInvalidate);
        console.log(
          `✅ [CACHE INVALIDATE] ${imagesToInvalidate.length} imágenes invalidadas`,
        );
      }
    } catch (error) {
      console.warn(
        "[TIENDAS DELETE] Advertencia invalidando imágenes:",
        error.message,
      );
    }

    return res.status(200).json({
      success: true,
      message: "Tienda eliminada exitosamente",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Error interno del servidor",
      details: error.message,
    });
  }
}
