/**
 * API Route: Crear Tienda
 * POST /api/tiendas/crear
 */

import {
  createStore,
  countStoresByPropietario,
} from "../../../backend/supabase/models/tienda/Store.model.js";
import ImagenTiendaModel from "../../../backend/supabase/models/imagenes/ImagenTienda.model.js";
import EtiquetaTiendaModel from "../../../backend/supabase/models/etiquetas/EtiquetaTienda.model.js";
import { createHorario } from "../../../backend/supabase/models/horario/Horario.model.js";
import {
  getUsuarioByAuthId,
  getUsuarioByClerkId,
  createUsuario,
} from "../../../backend/supabase/models/usuario/Usuario.model.js";
import LegalVerificationModel from "../../../backend/supabase/models/usuario/LegalVerification.model.js";
import { getRolByTipo, ROLES_IDS } from "../../../backend/supabase/models/roles/Roles.model.js";
import { supabaseAdmin } from "../../../backend/supabase/config/supabase.client.config.js";
import { invalidateStoreCache, invalidateStoreProductsCache } from "../../../backend/node-cache/dataCache.js";
import { invalidateImages } from "../../../backend/cache/imageStorageCache.js";
import { getAuth } from "@clerk/nextjs/server";

// Configurar límite de body a 10MB
export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb",
    },
  },
};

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

/**
 * Valida URLs de redes sociales
 */
function validarURLs(redesSociales) {
  if (!redesSociales || typeof redesSociales !== "object") return true;

  const urlPattern = /^https?:\/\/.+/i;
  const phonePattern = /^\+[\d\s\-\(\)]+$/; // Patrón para números de teléfono
  for (const [key, value] of Object.entries(redesSociales)) {
    if (value) {
      // Para WhatsApp, aceptar tanto URLs como números de teléfono
      if (key === "whatsapp") {
        if (!urlPattern.test(value) && !phonePattern.test(value)) {
          return { valid: false, campo: key };
        }
      } else {
        // Para otras redes sociales, verificar si es URL válida, si no intentar convertir
        if (!urlPattern.test(value)) {
          return { valid: false, campo: key };
        }
      }
    }
  }
  return { valid: true };
}

/**
 * Sanitiza texto para prevenir XSS
 */
function sanitizarTexto(texto) {
  if (!texto) return texto;
  return texto
    .replace(/<script[^>]*>.*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

/**
 * Valida formato de email
 */
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Valida horarios (apertura < cierre)
 */
function validarHorarios(horarios) {
  for (const horario of horarios) {
    if (horario.cerrado) continue;

    const [aperturaH, aperturaM] = horario.apertura.split(":").map(Number);
    const [cierreH, cierreM] = horario.cierre.split(":").map(Number);

    const aperturaMinutos = aperturaH * 60 + aperturaM;
    const cierreMinutos = cierreH * 60 + cierreM;

    if (aperturaMinutos >= cierreMinutos) {
      return { valid: false, dia: horario.dia_semana };
    }
  }
  return { valid: true };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  let tiendaCreada = null;
  let imagenesCreadas = [];
  let etiquetasCreadas = [];
  let horariosCreados = [];

  try {
    const {
      tienda,
      imagenes,
      etiquetas,
      horarios,
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider,
    } = req.body;

    // ========== VALIDACIONES PREVIAS ==========

    // 1. Validar datos obligatorios
    if (!tienda?.nombre_tienda || !tienda?.descripcion) {
      return res.status(400).json({
        success: false,
        error: "Nombre y descripción son obligatorios",
      });
    }

    // 2. Sanitizar textos
    tienda.nombre_tienda = sanitizarTexto(tienda.nombre_tienda);
    tienda.descripcion = sanitizarTexto(tienda.descripcion);

    // 3. Validar email
    if (tienda.email_contacto) {
      if (!validarEmail(tienda.email_contacto)) {
        return res.status(400).json({
          success: false,
          error: "El formato del email no es válido",
        });
      }
    }

    // 3.5 Convertir nombres de usuario a URLs válidas en redes sociales
    if (tienda.redes_sociales && typeof tienda.redes_sociales === 'object') {
      const redesConvertidas = {};
      for (const [key, value] of Object.entries(tienda.redes_sociales)) {
        if (value) {
          // Para WhatsApp, dejar tal cual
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
      tienda.redes_sociales = redesConvertidas;
    }

    // 4. Validar URLs de redes sociales
    const validacionURLs = validarURLs(tienda.redes_sociales);
    if (!validacionURLs.valid) {
      return res.status(400).json({
        success: false,
        error: `URL inválida en ${validacionURLs.campo}. Debe empezar con http:// o https://`,
      });
    }

    // 5. Validar horarios
    if (horarios && horarios.length > 0) {
      const validacionHorarios = validarHorarios(horarios);
      if (!validacionHorarios.valid) {
        return res.status(400).json({
          success: false,
          error: `Horario inválido: la hora de apertura debe ser menor que la de cierre (día ${validacionHorarios.dia})`,
        });
      }
    }

    // 6. Limitar etiquetas a 10
    if (etiquetas && etiquetas.length > 10) {
      return res.status(400).json({
        success: false,
        error: "Máximo 10 etiquetas permitidas",
      });
    }

    // 7. Obtener el ID numérico del usuario (Clerk/Firebase)
    if (!clerkUserId && !firebaseUserId && !authUserId) {
      return res.status(400).json({
        success: false,
        error: "Se requiere identificación de usuario (clerkUserId, firebaseUserId o authUserId)",
      });
    }

    const { userId: sessionClerkUserId } = getAuth(req);

    // Preferir la sesión real de Clerk para evitar depender de IDs stale del frontend.
    const resolvedClerkUserId = sessionClerkUserId
      || clerkUserId
      || (authProvider === 'clerk' ? authUserId : null);
    const resolvedFirebaseUserId = firebaseUserId
      || (authProvider === 'firebase' ? authUserId : null);
    const resolvedAuthProvider = resolvedClerkUserId
      ? 'clerk'
      : resolvedFirebaseUserId
        ? 'firebase'
        : authProvider;
    const resolvedAuthUserId = resolvedClerkUserId || resolvedFirebaseUserId || authUserId;

    let usuario = await getUsuarioByAuthId({
      clerkUserId: resolvedClerkUserId,
      firebaseUserId: resolvedFirebaseUserId,
      authUserId: resolvedAuthUserId,
      authProvider: resolvedAuthProvider,
    });

    // Auto-sincronización mínima para usuarios Clerk que aún no existen en tabla usuario.
    if (!usuario && resolvedClerkUserId) {
      const rolCliente = await getRolByTipo('cliente');
      if (!rolCliente) {
        return res.status(500).json({
          success: false,
          error: "Error de configuración: rol cliente no encontrado",
        });
      }

      try {
        usuario = await createUsuario({
          clerk_user_id: resolvedClerkUserId,
          nombre_completo: '',
          email: '',
          telefono: '',
          roles_id: rolCliente.id,
          fecha_registro: new Date().toISOString(),
          ultimo_login: new Date().toISOString(),
          perfil_publico: true,
          estado_usuario: 'activo',
        });
      } catch (createError) {
        // Si hubo condición de carrera y se creó justo antes, intentar recuperarlo.
        console.warn('⚠️ No se pudo crear usuario automáticamente en crear tienda:', createError?.message || createError);
        usuario = await getUsuarioByClerkId(resolvedClerkUserId);
      }
    }

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado. Cierra sesión, vuelve a iniciar y reintenta.",
      });
    }

    // 8. Bloqueo temporal: no permitir crear tienda hasta aprobación legal (excepto admin)
    const isAdmin = usuario.roles_id === ROLES_IDS.ADMIN;
    if (!isAdmin) {
      const verificacion = await LegalVerificationModel.getByUsuarioId(usuario.id);
      const estadoVerificacion = verificacion?.estado_verificacion || 'sin_solicitud';
      const hasVerificationRequest = Boolean(verificacion);
      const isEntrepreneurFlow = usuario.roles_id === ROLES_IDS.EMPRENDEDOR || hasVerificationRequest;

      if (isEntrepreneurFlow && estadoVerificacion !== LegalVerificationModel.STATUS.APROBADO) {
        return res.status(403).json({
          success: false,
          errorType: 'VERIFICATION_REQUIRED',
          error: 'Tu solicitud legal aún no ha sido aprobada',
          message: 'Para crear tienda debes esperar la aprobación de tu verificación legal.',
          verificationStatus: estadoVerificacion,
        });
      }
    }

    // 9. Verificar límite de tiendas (máximo 1 tienda por usuario)
    const tiendasCount = await countStoresByPropietario(usuario.id);

    if (tiendasCount >= 1) {
      return res.status(403).json({
        success: false,
        errorType: "STORE_LIMIT_REACHED",
        error: "Límite de tiendas alcanzado",
        message:
          "Actualmente el límite es de 1 tienda por usuario. Ya tienes una tienda creada.",
        currentCount: tiendasCount,
        maxAllowed: 1,
      });
    }

    // ========== CREAR TIENDA CON TRANSACCIÓN ==========

    // 10. Preparar datos de tienda
    const tiendaData = {
      ...tienda,
      id_propietario: usuario.id,
    };

    // 11. Crear la tienda principal
    tiendaCreada = await createStore(tiendaData);
    const tiendaId = tiendaCreada.id;

    console.log("✅ Tienda creada:", tiendaId);

    // Actualizar rol del usuario a "emprendedor"
    const { error: updateError } = await supabaseAdmin
      .from("usuario")
      .update({ roles_id: 5 })
      .eq("id", usuario.id);

    if (updateError) {
      console.error("❌ Error al actualizar el rol del usuario:", updateError);
      // Opcional: podrías decidir si hacer rollback de la tienda aquí
      // Por ahora, solo logueamos el error y continuamos
    }

    // 11. Crear imágenes (con rollback si falla)
    if (imagenes && imagenes.length > 0) {
      try {
        for (const imagen of imagenes) {
          const imagenCreada = await ImagenTiendaModel.create({
            ...imagen,
            tienda_id: tiendaId,
          });
          imagenesCreadas.push(imagenCreada);
        }
        console.log("✅ Imágenes creadas:", imagenes.length);
      } catch (error) {
        console.error("❌ Error al crear imágenes:", error);
        // Rollback: eliminar tienda
        await supabaseAdmin.from("tienda").delete().eq("id", tiendaId);
        throw new Error("Error al procesar imágenes: " + error.message);
      }
    }

    // 12. Crear etiquetas (con rollback si falla)
    if (etiquetas && etiquetas.length > 0) {
      try {
        for (const etiqueta of etiquetas) {
          // Manejar tanto si icon es string como si es objeto
          const iconId = typeof etiqueta.icono === 'string' ? etiqueta.icono : etiqueta.icono?.id;
          
          const etiquetaCreada = await EtiquetaTiendaModel.create({
            ...etiqueta,
            tienda_id: tiendaId,
            icono: iconId || etiqueta.icono // Usar iconId si está definido, si no usar el original
          });
          etiquetasCreadas.push(etiquetaCreada);
        }
        console.log("✅ Etiquetas creadas:", etiquetas.length);
      } catch (error) {
        console.error("❌ Error al crear etiquetas:", error);
        // Rollback: eliminar tienda e imágenes
        await supabaseAdmin
          .from("imagen_tienda")
          .delete()
          .eq("tienda_id", tiendaId);
        await supabaseAdmin.from("tienda").delete().eq("id", tiendaId);
        throw new Error("Error al procesar etiquetas: " + error.message);
      }
    }

    // 13. Crear horarios (con rollback si falla)
    if (horarios && horarios.length > 0) {
      try {
        for (const horario of horarios) {
          const horarioCreado = await createHorario({
            ...horario,
            tienda_id: tiendaId,
          });
          horariosCreados.push(horarioCreado);
        }
        console.log("✅ Horarios creados:", horarios.length);
      } catch (error) {
        console.error("❌ Error al crear horarios:", error);
        // Rollback: eliminar todo
        await supabaseAdmin.from("horario").delete().eq("tienda_id", tiendaId);
        await supabaseAdmin
          .from("etiqueta_tienda")
          .delete()
          .eq("tienda_id", tiendaId);
        await supabaseAdmin
          .from("imagen_tienda")
          .delete()
          .eq("tienda_id", tiendaId);
        await supabaseAdmin.from("tienda").delete().eq("id", tiendaId);
        throw new Error("Error al procesar horarios: " + error.message);
      }
    }

    // ✅ Invalidar cache después de crear tienda exitosamente
    try {
      invalidateStoreCache(parseInt(tiendaId));
      invalidateStoreProductsCache(parseInt(tiendaId));
      
      // ✅ Invalidar cache de imágenes (nuevas imágenes creadas)
      if (imagenesCreadas.length > 0) {
        const imagenesToInvalidate = imagenesCreadas
          .map(img => img.url_imagen)
          .filter(Boolean);
        
        if (imagenesToInvalidate.length > 0) {
          invalidateImages(imagenesToInvalidate);
        }
      }
    } catch (cacheError) {
      console.warn('[TIENDAS CREATE] Advertencia invalidando cache:', cacheError.message);
      // No bloquear respuesta si falla invalidación
    }

    return res.status(201).json({
      success: true,
      tienda: tiendaCreada,
      imagenesCount: imagenesCreadas.length,
      etiquetasCount: etiquetasCreadas.length,
      horariosCount: horariosCreados.length,
      message: "Tienda creada exitosamente con todas sus relaciones",
    });
  } catch (error) {
    console.error("❌ Error al crear tienda:", error);

    // Detectar errores específicos de PostgreSQL
    if (error.code === "23505") {
      // Constraint de unicidad violado
      if (error.message.includes("nombre_tienda")) {
        return res.status(409).json({
          success: false,
          errorType: "DUPLICATE_STORE",
          error: "Ya existe una tienda con este nombre",
          message:
            "El nombre de la tienda ya está en uso. Por favor, elige un nombre diferente.",
          details: error.details,
        });
      }
    }

    if (error.code === "23503") {
      // Foreign key violada
      return res.status(400).json({
        success: false,
        error: "Error de referencia: datos relacionados no encontrados",
      });
    }

    if (error.code === "23514") {
      // Check constraint violado
      return res.status(400).json({
        success: false,
        error: "Datos no válidos: " + error.message,
      });
    }

    // Error genérico
    return res.status(500).json({
      success: false,
      error: "Error al crear la tienda. Por favor, intenta nuevamente.",
    });
  }
}
