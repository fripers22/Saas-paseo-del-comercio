/**
 * Plazoletas Service
 *
 * Servicio centralizado para obtener plazoletas desde Supabase.
 * Cache gestionado en servidor (Node-cache 1h + triggers SQL).
 *
 * @module shared/data/Plazoletas/service
 */

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene todas las plazoletas activas desde el servidor
 * El servidor maneja cache (1h) con invalidación automática vía triggers SQL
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
    console.log("[SERVICE] Respuesta API recibida:", {
      success: result.success,
      count: result.data?.length || 0,
      message: result.message,
    });

    if (!result.success || !result.data) {
      console.error("[SERVICE] Respuesta API inválida:", result);
      throw new Error(result.message || "Respuesta inválida de la API");
    }

    // ✅ Mapear datos del backend al formato del frontend
    const plazoletas = result.data.map((plazoleta) => ({
      id: plazoleta.id,
      name: plazoleta.nombre,
      description: plazoleta.descripcion || "",
      slug: plazoleta.slug,
      iconoPlaza:
        plazoleta.url_imagen || "/assets/IconsButtonsHome/default.avif",
      imagenFondo:
        plazoleta.backgroundImage || "/assets/fondocards/default.avif",
      productsBackgroundImage: plazoleta.productsBackgroundImage || "",
    }));

    console.log(`[SERVICE] ${plazoletas.length} plazoletas obtenidas desde API (cache en servidor)`);

    return plazoletas;
  } catch (error) {
    console.error("[SERVICE] Error al obtener plazoletas:", error);
    return [];
  }
};

export default {
  getAllPlazoletas,
};
