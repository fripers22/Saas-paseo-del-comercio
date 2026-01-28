/**
 * Plazoletas Service
 *
 * Servicio centralizado para obtener plazoletas desde Supabase
 * con cache de 24 horas (datos cambian raramente)
 *
 * @module shared/data/Plazoletas/service
 */

// ========== CONSTANTES ==========

const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 horas
const CACHE_KEY = "plazoletas_cache";

// ========== HELPERS DE CACHE ==========

const getFromCache = () => {
  if (typeof window === "undefined") return null;

  try {
    console.log("[SERVICE] Buscando en caché...");
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) {
      console.log("[SERVICE] No hay datos en caché");
      return null;
    }

    const { data, timestamp } = JSON.parse(cached);
    const now = Date.now();

    if (now - timestamp > CACHE_DURATION) {
      console.log("[SERVICE] Caché expirado, eliminando");
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    console.log(
      `[SERVICE] Caché encontrado (${data.length} plazoletas):`,
      data.map((p) => ({ id: p.id, name: p.name, slug: p.slug })),
    );
    return data;
  } catch (error) {
    console.error("[SERVICE] Error leyendo cache de plazoletas:", error);
    return null;
  }
};

const saveToCache = (data) => {
  if (typeof window === "undefined") return;

  try {
    const cacheData = {
      data,
      timestamp: Date.now(),
    };
    console.log(`[SERVICE] Guardando ${data.length} plazoletas en caché`);
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error("[SERVICE] Error guardando cache de plazoletas:", error);
  }
};

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene todas las plazoletas activas con cache de 24 horas
 * @returns {Promise<Array>} Array de plazoletas mapeadas al formato del frontend
 */
export const getAllPlazoletas = async () => {
  console.log("[SERVICE] getAllPlazoletas iniciando...");

  // ✅ Intentar cache primero
  const cachedData = getFromCache();
  if (cachedData) {
    console.log("[SERVICE] Retornando datos desde caché:", {
      count: cachedData.length,
      plazas: cachedData.map((p) => ({ id: p.id, name: p.name, slug: p.slug })),
    });
    return cachedData;
  }

  console.log("[SERVICE] Cache miss, consultando API...");

  // Cache miss - consultar API
  try {
    const url = "/api/plazoletas/get-all?include_images=true&only_active=true";
    console.log("[SERVICE] Fetching:", url);

    const response = await fetch(url);

    if (!response.ok) {
      console.error(
        "[SERVICE] Error en respuesta HTTP:",
        response.status,
        response.statusText,
      );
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

    console.log(`[SERVICE] ${plazoletas.length} plazoletas mapeadas desde API`);

    // ✅ Guardar en cache por 24 horas
    saveToCache(plazoletas);

    return plazoletas;
  } catch (error) {
    console.error("[SERVICE] Error al obtener plazoletas:", error);
    return [];
  }
};

/**
 * Limpia el cache de plazoletas (útil tras actualizar datos)
 */
export const clearPlazoletasCache = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CACHE_KEY);
};
