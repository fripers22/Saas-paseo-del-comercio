/**
 * API Route: /api/tiendas/[id]/update
 *
 * Actualiza una tienda existente con todas sus relaciones
 * Invalida el cache de tienda y productos después de actualizar
 */

import { createClient } from "@supabase/supabase-js";
import {
  S3Client,
  DeleteObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { invalidateImages } from "../../../../backend/cache/contaboImageCache.js";
import {
  invalidateStoreCache,
  invalidateStoreProductsCache,
} from "../../../../backend/node-cache/dataCache.js";

// Cliente admin de Supabase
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
  forcePathStyle: true, // Necesario para Contabo
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Convierte un nombre de usuario o URL parcial a una URL válida de red social
 * @param {string} input - Nombre de usuario (ej: "boutique_elegante") o URL parcial
 * @param {string} platform - Plataforma (instagram, facebook, tiktok)
 * @returns {string|null} - URL válida o null si no es válido
 */
function convertToValidURL(input, platform) {
  if (!input || typeof input !== 'string') return null;
  
  input = input.trim();
  if (!input) return null;

  // Si ya es una URL completa, retornarla tal cual
  if (/^https?:\/\/.+/i.test(input)) {
    return input;
  }

  // Mapear plataformas a sus URLs base
  const platformURLs = {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    tiktok: 'https://tiktok.com/@',
    youtube: 'https://youtube.com/',
    linkedin: 'https://linkedin.com/in/'
  };

  const baseURL = platformURLs[platform.toLowerCase()];
  
  if (!baseURL) {
    console.warn(`⚠️ Plataforma no reconocida: ${platform}`);
    return null;
  }

  return `${baseURL}${input}`;
}

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    return res
      .status(405)
      .json({ success: false, error: "Método no permitido" });
  }

  const { id: idString } = req.query;
  const id = parseInt(idString, 10); // Convertir a número
  const { tiendaData, tags, businessDays, logo } = req.body;

  if (!id || !idString) {
    return res
      .status(400)
      .json({ success: false, error: "ID de tienda requerido" });
  }

  try {
    console.log("📝 Iniciando actualización de tienda:", id);

    // 🆕 Convertir nombres de usuario a URLs válidas en redes sociales
    if (tiendaData.redes_sociales && typeof tiendaData.redes_sociales === 'object') {
      const redesConvertidas = {};
      for (const [key, value] of Object.entries(tiendaData.redes_sociales)) {
        if (value) {
          // Para WhatsApp, dejar tal cual si es un número o URL
          if (key === 'whatsapp') {
            redesConvertidas[key] = value;
          } else {
            // Para otras redes, convertir si es necesario
            const urlValida = convertToValidURL(value, key);
            redesConvertidas[key] = urlValida || value;
            if (urlValida !== value) {
              console.log(`✅ Servidor: ${key} convertida de "${value}" a "${urlValida}"`);
            }
          }
        }
      }
      tiendaData.redes_sociales = redesConvertidas;
    }

    // 1. Actualizar datos básicos de la tienda
    const { data: tiendaActualizada, error: tiendaError } = await supabaseAdmin
      .from("tienda")
      .update({
        nombre_tienda: tiendaData.nombre_tienda,
        descripcion: tiendaData.descripcion,
        email_contacto: tiendaData.email_contacto,
        telefono_contacto: tiendaData.telefono_contacto,
        direccion: tiendaData.direccion,
        redes_sociales: tiendaData.redes_sociales,
      })
      .eq("id", id)
      .select()
      .single();

    if (tiendaError) {
      console.error("❌ Error al actualizar tienda:", tiendaError);
      return res.status(500).json({
        success: false,
        error: "Error al actualizar tienda",
        details: tiendaError.message,
      });
    }

    console.log("✅ Tienda actualizada:", tiendaActualizada);

    // 2. Actualizar etiquetas (solo si se envían en el request)
    // Si tags es undefined, no se tocan las etiquetas existentes
    // Si tags es un array (vacío o con datos), se reemplazan todas
    if (tags !== undefined) {
      // Eliminar etiquetas existentes
      await supabaseAdmin.from("etiqueta_tienda").delete().eq("tienda_id", id);

      // Insertar nuevas etiquetas (si hay)
      if (tags.length > 0) {
        const etiquetasToInsert = tags.map((tag) => {
          // Manejar tanto si icon es string como si es objeto
          const iconId = typeof tag.icon === 'string' ? tag.icon : tag.icon?.id;
          
          if (!iconId) {
            throw new Error(`Icon inválido para etiqueta "${tag.text}". Debe ser un string o un objeto con propiedad 'id'`);
          }

          return {
            tienda_id: id,
            nombre: tag.text || tag.nombre,
            icono: iconId,
            color: tag.color,
          };
        });

        const { error: etiquetasError } = await supabaseAdmin
          .from("etiqueta_tienda")
          .insert(etiquetasToInsert);

        if (etiquetasError) {
          console.error("⚠️ Error al actualizar etiquetas:", etiquetasError);
        } else {
          console.log("✅ Etiquetas actualizadas");
        }
      } else {
        console.log("✅ Etiquetas eliminadas (array vacío)");
      }
    } else {
      console.log("⏭️ Etiquetas no modificadas (no enviadas en request)");
    }

    // 3. Actualizar horarios (solo si se envían en el request)
    // Si businessDays es undefined, no se tocan los horarios existentes
    // Si businessDays es un array (vacío o con datos), se reemplazan todos
    if (businessDays !== undefined) {
      // Eliminar horarios existentes
      await supabaseAdmin.from("horario").delete().eq("tienda_id", id);

      // Mapeo de nombres de días a números (1-7)
      const dayNameToNumber = {
        Lunes: 1,
        Martes: 2,
        Miércoles: 3,
        Jueves: 4,
        Viernes: 5,
        Sábado: 6,
        Domingo: 7,
      };

      // Insertar nuevos horarios
      const horariosToInsert = businessDays.map((day) => {
        const diaSemana = dayNameToNumber[day.label];

        return {
          tienda_id: id,
          dia_semana: diaSemana,
          apertura: day.openTime,
          cierre: day.closeTime,
          cerrado: day.closed || !day.selected,
        };
      });

      if (horariosToInsert.length > 0) {
        const { error: horariosError } = await supabaseAdmin
          .from("horario")
          .insert(horariosToInsert);

        if (horariosError) {
          console.error("⚠️ Error al actualizar horarios:", horariosError);
        } else {
          console.log("✅ Horarios actualizados");
        }
      } else {
        console.log("✅ Horarios eliminados (array vacío)");
      }
    } else {
      console.log("⏭️ Horarios no modificados (no enviados en request)");
    }

    // 4. Manejar actualización del logo
    if (logo) {
      console.log("🖼️ [UPDATE] Logo recibido:", logo);
      console.log("🖼️ [UPDATE] Tipo de logo:", typeof logo);
      console.log("🖼️ Procesando actualización de logo...");

      // Obtener logo actual de la base de datos
      const { data: imagenActual, error: imagenError } = await supabaseAdmin
        .from("imagen_tienda")
        .select("*")
        .eq("tienda_id", id)
        .eq("tipo_imagen", "logo")
        .single();

      console.log("🔍 [UPDATE] Imagen actual en BD:", imagenActual);

      // Determinar URL del logo (puede ser string o objeto con variantes)
      const logoUrl =
        typeof logo === "object" ? logo.url_imagen || logo.url : logo;

      // Si hay un logo nuevo diferente al actual
      const logoHaCambiado =
        imagenActual && imagenActual.url_imagen !== logoUrl;

      console.log("🔍 [UPDATE] ¿Logo ha cambiado?:", logoHaCambiado);
      console.log("🔍 [UPDATE] URL actual:", imagenActual?.url_imagen);
      console.log("🔍 [UPDATE] URL nueva:", logoUrl);

      if (logoHaCambiado) {
        console.log("🔄 El logo ha cambiado, actualizando...");

        // Extraer la key del logo anterior de Contabo para eliminarlo (incluyendo variantes)
        try {
          const urlAnterior = imagenActual.url_imagen;
          // URL format puede ser:
          // Formato 1: https://usc1.contabostorage.com/paseocomercio/tiendas/...
          // Formato 2: https://usc1.contabostorage.com/{tenant_id}:{bucket_name}/tiendas/...

          const urlParts = urlAnterior.split("/");
          let bucketName = process.env.S3_BUCKET_NAME || "paseocomercio";
          let key;

          // Detectar formato de URL
          if (urlParts[3] && urlParts[3].includes(":")) {
            // Formato con tenant:bucket
            const tenantAndBucket = urlParts[3];
            const parts = tenantAndBucket.split(":");
            bucketName = parts[1] || bucketName;
            key = urlParts.slice(4).join("/");
          } else {
            // Formato simple: bucket/path
            key = urlParts.slice(4).join("/");
          }

          console.log("🗑️ Intentando eliminar imágenes anteriores de Contabo:");
          console.log("   - URL completa:", urlAnterior);
          console.log("   - Bucket:", bucketName);
          console.log("   - Key original:", key);

          // Eliminar imagen original y todas sus variantes
          const keysToDelete = [
            key, // Original
            `${key}-thumb`, // Thumbnail
            `${key}-medium`, // Medium
            `${key}-large`, // Large
          ];

          for (const keyToDelete of keysToDelete) {
            try {
              const deleteCommand = new DeleteObjectCommand({
                Bucket: bucketName,
                Key: keyToDelete,
              });

              await s3Client.send(deleteCommand);
              console.log("   ✅ Eliminado:", keyToDelete);
            } catch (delError) {
              // Algunas variantes pueden no existir, es normal
              console.log(
                "   ⏭️ No existe o no se pudo eliminar:",
                keyToDelete,
              );
            }
          }

          console.log("✅ Limpieza de archivos anteriores completada");
        } catch (deleteError) {
          console.error(
            "⚠️ Error al eliminar imágenes anteriores:",
            deleteError.name,
          );
          // Continuar aunque falle la eliminación
        }

        // ACTUALIZAR el registro en BD con variantes si están disponibles
        console.log("🔄 Actualizando registro de logo en BD...");

        // 🆕 Preparar datos de actualización
        const updateData = {
          url_imagen: logoUrl,
          fecha_subida: new Date().toISOString(),
        };

        // Si el logo es un objeto con variantes, incluirlas
        if (typeof logo === "object") {
          updateData.url_thumb = logo.url_thumb || null;
          updateData.url_medium = logo.url_medium || null;
          updateData.url_large = logo.url_large || null;
          updateData.variantes = logo.variants || null;
          console.log("✅ Logo actualizado CON variantes");
        } else {
          // Si es solo URL (string), mantener variantes existentes
          console.log(
            "⏭️ Logo actualizado solo URL, se preservan variantes existentes",
          );
        }

        const { error: updateError } = await supabaseAdmin
          .from("imagen_tienda")
          .update(updateData)
          .eq("id_imagen", imagenActual.id_imagen);

        if (updateError) {
          console.error("⚠️ Error al actualizar logo:", updateError);
        } else {
          console.log("✅ Logo actualizado en BD correctamente");
        }
      } else if (!imagenActual) {
        // Si no existe un logo, crear uno nuevo
        console.log("🆕 Creando nuevo registro de logo...");

        const insertData = {
          tienda_id: id,
          url_imagen: logoUrl,
          tipo_imagen: "logo",
          activa: true,
        };

        // Si el logo tiene variantes, incluirlas
        if (typeof logo === "object") {
          insertData.url_thumb = logo.url_thumb || null;
          insertData.url_medium = logo.url_medium || null;
          insertData.url_large = logo.url_large || null;
          insertData.variantes = logo.variants || null;
        }

        const { error: insertError } = await supabaseAdmin
          .from("imagen_tienda")
          .insert(insertData);

        if (insertError) {
          console.error("⚠️ Error al insertar nuevo logo:", insertError);
        } else {
          console.log("✅ Nuevo logo registrado en la base de datos");
        }
      } else {
        console.log("⏭️ Logo no cambió, manteniendo el actual");
      }
    }

    // ✅ INVALIDAR CACHE: La tienda y sus productos han sido actualizados
    invalidateStoreCache(id);
    invalidateStoreProductsCache(id);
    console.log(
      `✅ [CACHE INVALIDATE] Tienda #${id} y sus productos invalidados`,
    );

    // ✅ Invalidar cache de imágenes (logo e imagen de portada actualizadas)
    try {
      const imagesToInvalidate = [];
      
      // Si logo es un string URL o tiene url_imagen
      if (typeof logo === 'string' && logo) {
        imagesToInvalidate.push(logo);
      } else if (typeof logo === 'object' && logo?.url_imagen) {
        imagesToInvalidate.push(logo.url_imagen);
      }

      if (imagesToInvalidate.length > 0) {
        invalidateImages(imagesToInvalidate);
        console.log(
          `✅ [CACHE INVALIDATE] ${imagesToInvalidate.length} imágenes invalidadas`,
        );
      }
    } catch (error) {
      console.warn(
        "[TIENDAS UPDATE] Advertencia invalidando imágenes:",
        error.message,
      );
    }

    // Agregar headers para prevenir cache del navegador
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    return res.status(200).json({
      success: true,
      message: "Tienda actualizada exitosamente",
      data: tiendaActualizada,
    });
  } catch (error) {
    console.error("❌ Error en la actualización:", error);
    return res.status(500).json({
      success: false,
      error: "Error al actualizar la tienda",
      details: error.message,
    });
  }
}
