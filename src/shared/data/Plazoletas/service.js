/**
 * Plazoletas Service
 *
 * Servicio centralizado para obtener plazoletas desde Supabase.
 * Cache gestionado en servidor (Node-cache 1h, invalidación manual desde endpoints).
 *
 * @module shared/data/Plazoletas/service
 */

// ========== FUNCIONES DE CONSULTA ==========
const DEBUG_LOGS = process.env.NEXT_PUBLIC_DEBUG_LOGS === 'true';

/**
 * Obtiene todas las plazoletas activas desde el servidor
 * El servidor maneja cache (1h) con invalidación manual desde endpoints API
 * @returns {Promise<Array>} Array de plazoletas mapeadas al formato del frontend
 */
export const getAllPlazoletas = async () => {
  // ✅ Consultar API directamente (cache en servidor)
  try {
    const url = "/api/plazoletas/get-all?include_images=true&only_active=true";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Error al obtener plazoletas: ${response.status} ${response.statusText}`,
      );
    }

    const result = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.message || "Respuesta inválida de la API");
    }

    // ✅ Mapear datos del backend al formato del frontend
    const plazoletas = result.data.map((plazoleta) => ({
      id: plazoleta.id,
      name: plazoleta.nombre,
      description: plazoleta.descripcion || "",
      slug: plazoleta.slug,
      // ✅ Pasar objetos completos con variantes para optimización de imágenes
      iconoPlaza: plazoleta.url_imagen || "/assets/IconsButtonsHome/default.avif",
      imagenFondo: plazoleta.backgroundImage || "/assets/fondocards/default.avif",
      productsBackgroundImage: plazoleta.productsBackgroundImage || "",
    }));

    // ✅ LOG RESUMEN
    if (DEBUG_LOGS) {
      console.log(`📦 [PLAZOLETAS] ${plazoletas.length} plazas cargadas`);
    }

    return plazoletas;
  } catch (error) {
    console.error("[SERVICE] Error al obtener plazoletas:", error);
    return [];
  }
};

export default {
  getAllPlazoletas,
};
