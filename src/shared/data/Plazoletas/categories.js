/**
 * =========================================
 * DICCIONARIO MAESTRO DE PLAZOLETAS
 * =========================================
 * 
 * Fuente única de verdad para todas las plazoletas del centro comercial.
 * 
 * ESTRUCTURA DE DATOS (mapeo desde Supabase):
 * - id: Identificador único (number) - desde BD plazoleta.id
 * - name: Nombre de la plazoleta - desde BD plazoleta.nombre
 * - description: Descripción corta - desde BD plazoleta.descripcion
 * - slug: URL-friendly identifier - desde BD plazoleta.slug
 * - iconoPlaza: URL del icono (Contabo S3) - desde BD imagen_plazoleta.url_imagen (tipo='principal')
 * - imagenFondo: URL de imagen de fondo (Contabo S3) - desde BD imagen_plazoleta.url_imagen (tipo='fondo')
 * 
 * CONEXIÓN CON BACKEND:
 * Este archivo será reemplazado por datos dinámicos desde /api/get-plazoletas
 * cuando se conecte con Supabase.
 * 
 * @module shared/data/Plazoletas/categories
 * @description Datos estáticos de plazoletas (temporal hasta conexión con BD)
 */

/**
 * DICCIONARIO DE PLAZOLETAS
 * Objeto indexado por slug para acceso rápido O(1)
 * 
 * IMPORTANTE: Este objeto está vacío por defecto.
 * Los datos se cargan dinámicamente desde Supabase mediante loadCategoriesFromAPI()
 * y se gestionan globalmente a través de PlazoletasContext.
 * 
 * Solo se usa como fallback inicial antes de la carga desde la BD.
 */
export const CATEGORIES_DICT = {};

/**
 * ARRAY DE PLAZOLETAS (ordenado alfabéticamente por defecto)
 * Útil cuando necesitas iterar sobre todas las plazoletas
 * 
 * IMPORTANTE: Este array está vacío por defecto.
 * Los datos se cargan dinámicamente desde Supabase.
 */
export const CATEGORIES_ARRAY = [];

/**
 * =========================================
 * FUNCIONES HELPER
 * =========================================
 * API para acceder y manipular los datos de plazoletas
 */

/**
 * Obtener plazoleta completa por ID
 * @param {string} categoryId - ID de la plazoleta
 * @returns {Object|null} Objeto de plazoleta o null si no existe
 */
export const getCategoryById = (categoryId) => {
  return CATEGORIES_DICT[categoryId] || null;
};

/**
 * Obtener todas las plazoletas
 * @returns {Array} Array de todas las plazoletas
 */
export const getAllCategories = () => {
  return CATEGORIES_ARRAY;
};

/**
 * Buscar plazoletas por texto
 * @param {string} query - Texto a buscar (busca en nombre y descripción)
 * @returns {Array} Array de plazoletas que coinciden con la búsqueda
 */
export const searchCategories = (query) => {
  if (!query || !query.trim()) return CATEGORIES_ARRAY;
  
  const lowerQuery = query.toLowerCase().trim();
  return CATEGORIES_ARRAY.filter(cat =>
    cat.name.toLowerCase().includes(lowerQuery) ||
    cat.description.toLowerCase().includes(lowerQuery)
  );
};

/**
 * Obtener IDs de todas las plazoletas
 * @returns {Array} Array de IDs de plazoletas
 */
export const getCategoryIds = () => {
  return Object.keys(CATEGORIES_DICT);
};

/**
 * Verificar si existe una plazoleta
 * @param {string} categoryId - ID de la plazoleta a verificar
 * @returns {boolean} true si existe, false si no
 */
export const categoryExists = (categoryId) => {
  return categoryId in CATEGORIES_DICT;
};

/**
 * =========================================
 * CARGA DINÁMICA DESDE API
 * =========================================
 */

/**
 * Cargar plazoletas dinámicamente desde la API de Supabase
 * 
 * Esta función reemplaza los datos estáticos con datos reales desde la BD.
 * Mapea la respuesta del backend al formato esperado por el frontend.
 * 
 * MAPEO DE DATOS (Backend → Frontend):
 * - plazoleta.id → id (number)
 * - plazoleta.nombre → name (string)
 * - plazoleta.descripcion → description (string)
 * - plazoleta.slug → slug (string)
 * - imagen_plazoleta (tipo='principal') → iconoPlaza (url)
 * - imagen_plazoleta (tipo='fondo') → imagenFondo (url)
 * 
 * @returns {Promise<{CATEGORIES_DICT: Object, CATEGORIES_ARRAY: Array}>}
 * @throws {Error} Si falla la petición a la API
 * 
 * @example
 * const { CATEGORIES_DICT, CATEGORIES_ARRAY } = await loadCategoriesFromAPI();
 */
export const loadCategoriesFromAPI = async () => {
  console.log('\n🟦 [CATEGORIES] loadCategoriesFromAPI - INICIO');
  try {
    // Llamar a la API con parámetros para incluir imágenes
    console.log('🟦 [CATEGORIES] Llamando a /api/plazoletas/get-all...');
    const response = await fetch('/api/plazoletas/get-all?include_images=true&only_active=true');
    
    console.log('🟦 [CATEGORIES] Respuesta HTTP:', response.status, response.statusText);
    
    if (!response.ok) {
      throw new Error(`Error al cargar plazoletas: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('🟦 [CATEGORIES] Datos recibidos:', result);

    if (!result.success || !result.data) {
      throw new Error(result.message || 'Respuesta inválida de la API');
    }

    console.log('✅ [CATEGORIES] Plazoletas en respuesta:', result.data.length);

    // Mapear datos del backend al formato del frontend
    const categoriesDict = {};
    
    result.data.forEach((plazoleta, idx) => {
      console.log(`  📍 Plazoleta ${idx + 1}: ${plazoleta.nombre}`);
      console.log(`    - ID: ${plazoleta.id}`);
      console.log(`    - Slug: ${plazoleta.slug}`);
      console.log(`    - url_imagen (icono): ${plazoleta.url_imagen || 'NO'}`);
      console.log(`    - backgroundImage (fondo): ${plazoleta.backgroundImage || 'NO'}`);
      console.log(`    - productsBackgroundImage: ${plazoleta.productsBackgroundImage || 'NO'}`);
      
      // Construir objeto con estructura del frontend
      categoriesDict[plazoleta.slug] = {
        id: plazoleta.id,
        name: plazoleta.nombre,
        description: plazoleta.descripcion || '',
        slug: plazoleta.slug,
        iconoPlaza: plazoleta.url_imagen || '/assets/IconsButtonsHome/default.avif',
        imagenFondo: plazoleta.backgroundImage || '/assets/fondocards/default.avif',
        productsBackgroundImage: plazoleta.productsBackgroundImage || ''
      };
      
      console.log(`    ✅ Mapeado a:`, {
        iconoPlaza: categoriesDict[plazoleta.slug].iconoPlaza,
        imagenFondo: categoriesDict[plazoleta.slug].imagenFondo
      });
    });

    const categoriesArray = Object.values(categoriesDict);
    
    console.log('✅ [CATEGORIES] Categorías procesadas:', categoriesArray.length);
    console.log('🟦 [CATEGORIES] loadCategoriesFromAPI - FIN\n');

    return {
      CATEGORIES_DICT: categoriesDict,
      CATEGORIES_ARRAY: categoriesArray
    };

  } catch (error) {
    console.error('❌ [CATEGORIES] Error cargando plazoletas desde API:', error);
    
    // En caso de error, retornar datos estáticos como fallback
    console.warn('⚠️ [CATEGORIES] Usando datos estáticos como fallback');
    return {
      CATEGORIES_DICT,
      CATEGORIES_ARRAY
    };
  }
};

// Exportación por defecto del diccionario
export default CATEGORIES_DICT;
