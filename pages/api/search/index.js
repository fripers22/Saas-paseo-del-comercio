/**
 * API Route: /api/search
 * 
 * Endpoint de búsqueda avanzada con:
 * - Búsqueda difusa (fuzzy search)
 * - Búsqueda en múltiples campos
 * - Búsqueda de productos Y tiendas
 * - Paginación
 * - Relevancia/scoring
 */

import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

/**
 * Calcula similitud de Levenshtein (distancia de edición)
 * Retorna un score de 0 a 1 (1 = coincidencia exacta)
 */
function levenshteinSimilarity(str1, str2) {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();
  
  // Coincidencia exacta
  if (s1 === s2) return 1;
  
  const len1 = s1.length;
  const len2 = s2.length;
  
  // String vacío
  if (len1 === 0) return len2 === 0 ? 1 : 0;
  if (len2 === 0) return 0;
  
  // Matriz de distancias
  const matrix = Array(len1 + 1).fill(null).map(() => Array(len2 + 1).fill(0));
  
  for (let i = 0; i <= len1; i++) matrix[i][0] = i;
  for (let j = 0; j <= len2; j++) matrix[0][j] = j;
  
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,      // Eliminación
        matrix[i][j - 1] + 1,      // Inserción
        matrix[i - 1][j - 1] + cost // Sustitución
      );
    }
  }
  
  const distance = matrix[len1][len2];
  const maxLen = Math.max(len1, len2);
  
  return 1 - (distance / maxLen);
}

/**
 * Calcula relevancia de un texto respecto a una query
 * Considera: inicio de palabra, palabra completa, substring
 */
function calculateRelevance(text, query, field = 'name') {
  if (!text || !query) return 0;
  
  const textLower = text.toLowerCase();
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/).filter(w => w.length > 0);
  
  let score = 0;
  
  // Bonus por campo (nombre es más relevante que descripción)
  const fieldWeight = {
    'name': 3,
    'description': 1.5,
    'category': 1,
    'store': 2
  }[field] || 1;
  
  queryWords.forEach(word => {
    // Coincidencia exacta de palabra completa
    const wordRegex = new RegExp(`\\b${word}\\b`, 'i');
    if (wordRegex.test(textLower)) {
      score += 10 * fieldWeight;
    }
    
    // Comienza con la palabra
    if (textLower.startsWith(word)) {
      score += 7 * fieldWeight;
    }
    
    // Contiene la palabra
    if (textLower.includes(word)) {
      score += 5 * fieldWeight;
    }
    
    // Búsqueda difusa
    const similarity = levenshteinSimilarity(word, textLower);
    if (similarity > 0.7) {
      score += similarity * 3 * fieldWeight;
    }
  });
  
  // Bonus por longitud similar
  const lengthRatio = Math.min(queryLower.length, textLower.length) / 
                     Math.max(queryLower.length, textLower.length);
  if (lengthRatio > 0.5) {
    score += lengthRatio * 2;
  }
  
  return score;
}

/**
 * Buscar productos
 */
async function searchProducts(query, limit = 50, offset = 0) {
  try {
    // Obtener todos los productos activos con sus relaciones
    const { data, error } = await supabaseAdmin
      .from('producto')
      .select(`
        id,
        nombre,
        descripcion,
        precio_base,
        calificacion_promedio,
        total_valoracion,
        total_visualizaciones,
        tienda_id,
        categoria_id,
        estado_producto,
        categoria!inner (
          id,
          nombre
        ),
        tienda!inner (
          id,
          nombre_tienda
        ),
        imagen_productos!left (
          url_imagen,
          url_thumb,
          url_medium,
          url_large,
          orden,
          activa
        )
      `)
      .eq('estado_producto', 'publicado')
      .limit(500); // Pre-filtrar a nivel DB

    if (error) throw error;

    // Calcular relevancia para cada producto
    const productsWithScore = data.map(product => {
      let totalScore = 0;
      
      // Buscar en nombre (peso mayor)
      totalScore += calculateRelevance(product.nombre, query, 'name');
      
      // Buscar en descripción
      if (product.descripcion) {
        totalScore += calculateRelevance(product.descripcion, query, 'description');
      }
      
      // Buscar en categoría
      if (product.categoria?.nombre) {
        totalScore += calculateRelevance(product.categoria.nombre, query, 'category');
      }
      
      // Buscar en nombre de tienda
      if (product.tienda?.nombre_tienda) {
        totalScore += calculateRelevance(product.tienda.nombre_tienda, query, 'store');
      }
      
      return {
        ...product,
        _relevance: totalScore
      };
    });

    // Filtrar productos con relevancia > 0 y ordenar por relevancia
    const relevantProducts = productsWithScore
      .filter(p => p._relevance > 2) // Umbral mínimo de relevancia
      .sort((a, b) => b._relevance - a._relevance)
      .slice(offset, offset + limit);

    // Mapear a formato de respuesta
    const products = relevantProducts.map(product => {
      const imagenes = (product.imagen_productos || [])
        .filter(img => img.activa !== false)
        .sort((a, b) => (a.orden || 999) - (b.orden || 999));
      
      const primeraImagen = imagenes[0];

      return {
        id: product.id,
        type: 'product',
        name: product.nombre,
        description: product.descripcion,
        price: product.precio_base,
        rating: product.calificacion_promedio || 0,
        reviewCount: product.total_valoracion || 0,
        image: primeraImagen ? {
          url_imagen: primeraImagen.url_imagen,
          url_thumb: primeraImagen.url_thumb,
          url_medium: primeraImagen.url_medium,
          url_large: primeraImagen.url_large,
        } : null,
        storeId: product.tienda_id,
        storeName: product.tienda?.nombre_tienda || 'Tienda',
        categoria: product.categoria?.nombre || 'sin-categoria',
        views: product.total_visualizaciones || 0,
        relevance: Math.round(product._relevance * 100) / 100
      };
    });

    return products;
  } catch (error) {
    console.error('❌ Error buscando productos:', error);
    return [];
  }
}

/**
 * Buscar tiendas
 */
async function searchStores(query, limit = 20, offset = 0) {
  try {
    // Obtener todas las tiendas
    const { data, error } = await supabaseAdmin
      .from('tienda')
      .select(`
        id,
        nombre_tienda,
        descripcion,
        redes_sociales,
        fecha_creacion,
        organizacion_id,
        id_propietario,
        imagen_tienda!imagen_tienda_tienda_id_fkey (
          url_imagen,
          url_thumb,
          url_medium,
          url_large,
          tipo_imagen,
          activa
        )
      `)
      .limit(200); // Pre-filtrar a nivel DB

    if (error) throw error;

    // Calcular relevancia para cada tienda
    const storesWithScore = data.map(store => {
      let totalScore = 0;
      
      // Buscar en nombre (peso mayor)
      totalScore += calculateRelevance(store.nombre_tienda, query, 'name');
      
      // Buscar en descripción
      if (store.descripcion) {
        totalScore += calculateRelevance(store.descripcion, query, 'description');
      }
      
      return {
        ...store,
        _relevance: totalScore
      };
    });

    // Filtrar tiendas con relevancia > 0 y ordenar por relevancia
    const relevantStores = storesWithScore
      .filter(s => s._relevance > 2) // Umbral mínimo de relevancia
      .sort((a, b) => b._relevance - a._relevance)
      .slice(offset, offset + limit);

    // Mapear a formato de respuesta
    const stores = relevantStores.map(store => {
      const logoImage = Array.isArray(store.imagen_tienda) 
        ? store.imagen_tienda.find(img => img.activa && img.tipo_imagen === 'logo')
        : store.imagen_tienda;
      
      return {
        id: store.id,
        type: 'store',
        name: store.nombre_tienda,
        description: store.descripcion,
        logo: logoImage ? {
          url_imagen: logoImage.url_imagen,
          url_thumb: logoImage.url_thumb,
          url_medium: logoImage.url_medium,
          url_large: logoImage.url_large,
        } : null,
        image: logoImage ? {
          url_imagen: logoImage.url_imagen,
          url_thumb: logoImage.url_thumb,
          url_medium: logoImage.url_medium,
          url_large: logoImage.url_large,
        } : null,
        socialMedia: store.redes_sociales,
        fechaCreacion: store.fecha_creacion,
        relevance: Math.round(store._relevance * 100) / 100
      };
    });

    return stores;
  } catch (error) {
    console.error('❌ Error buscando tiendas:', error);
    return [];
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { 
      query, 
      searchType = 'all', // 'all', 'products', 'stores'
      limit = 50, 
      offset = 0 
    } = req.body;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({ 
        error: 'Query debe tener al menos 2 caracteres' 
      });
    }

    const cleanQuery = query.trim();
    let results = {
      products: [],
      stores: [],
      total: 0
    };

    // Buscar según el tipo solicitado
    if (searchType === 'all' || searchType === 'products') {
      results.products = await searchProducts(cleanQuery, limit, offset);
    }

    if (searchType === 'all' || searchType === 'stores') {
      results.stores = await searchStores(cleanQuery, limit, offset);
    }

    results.total = results.products.length + results.stores.length;

    console.log(`🔍 [API/SEARCH] Query: "${cleanQuery}" | ${results.products.length} productos, ${results.stores.length} tiendas`);

    // Headers anti-cache
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    return res.status(200).json({
      success: true,
      query: cleanQuery,
      ...results
    });

  } catch (error) {
    console.error('❌ Error en /api/search:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
