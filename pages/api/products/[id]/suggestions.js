/**
 * API: /api/products/[id]/suggestions
 * Sistema de recomendación de productos sugeridos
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

export default async function handler(req, res) {
  const { id: productId } = req.query;

  console.log('🎯 API Suggestions llamada - productId:', productId);

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  if (!productId) {
    return res.status(400).json({ error: 'ID de producto requerido' });
  }

  try {
    console.log('📦 Obteniendo producto actual:', productId);
    
    // 1. Obtener producto actual con todas sus relaciones
    const { data: currentProduct, error: productError } = await supabaseAdmin
      .from('producto')
      .select(`
        id,
        nombre,
        precio_base,
        categoria_id,
        tienda_id,
        calificacion_promedio,
        total_valoracion,
        etiqueta_producto (
          id,
          nombre,
          color,
          icono
        )
      `)
      .eq('id', productId)
      .single();

    if (productError || !currentProduct) {
      console.error('❌ Error obteniendo producto:', productError);
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    console.log('✅ Producto encontrado:', currentProduct.nombre);

    // Extraer nombres de etiquetas del producto actual
    const currentProductTags = (currentProduct.etiqueta_producto || []).map(et => et.nombre.toLowerCase());

    // 2. NIVEL 1: Productos de la misma categoría (70%)
    const { data: sameCategoryProducts } = await supabaseAdmin
      .from('producto')
      .select(`
        id,
        nombre,
        precio_base,
        cantidad,
        estado_producto,
        calificacion_promedio,
        total_valoracion,
        tienda_id,
        categoria_id,
        imagen_productos!left (
          url_imagen,
          orden,
          activa
        ),
        etiqueta_producto (
          id,
          nombre,
          color,
          icono
        )
      `)
      .eq('categoria_id', currentProduct.categoria_id)
      .neq('id', productId)
      .eq('estado_producto', 'publicado')
      .gt('cantidad', 0)
      .eq('imagen_productos.activa', true)
      .limit(20);

    console.log('📊 Productos misma categoría:', sameCategoryProducts?.length || 0);

    // 3. NIVEL 2: Productos de la misma tienda (20%)
    const { data: sameStoreProducts } = await supabaseAdmin
      .from('producto')
      .select(`
        id,
        nombre,
        precio_base,
        cantidad,
        estado_producto,
        calificacion_promedio,
        total_valoracion,
        tienda_id,
        categoria_id,
        imagen_productos!left (
          url_imagen,
          orden,
          activa
        ),
        etiqueta_producto (
          id,
          nombre,
          color,
          icono
        )
      `)
      .eq('tienda_id', currentProduct.tienda_id)
      .neq('id', productId)
      .eq('estado_producto', 'publicado')
      .gt('cantidad', 0)
      .eq('imagen_productos.activa', true)
      .limit(10);

    console.log('🏪 Productos misma tienda:', sameStoreProducts?.length || 0);

    // 4. NIVEL 3: Productos trending de otras categorías (10%)
    const { data: trendingProducts } = await supabaseAdmin
      .from('producto')
      .select(`
        id,
        nombre,
        precio_base,
        cantidad,
        estado_producto,
        calificacion_promedio,
        total_valoracion,
        tienda_id,
        categoria_id,
        imagen_productos!left (
          url_imagen,
          orden,
          activa
        ),
        etiqueta_producto (
          id,
          nombre,
          color,
          icono
        )
      `)
      .neq('categoria_id', currentProduct.categoria_id)
      .neq('id', productId)
      .eq('estado_producto', 'publicado')
      .gt('cantidad', 0)
      .eq('imagen_productos.activa', true)
      .gte('calificacion_promedio', 4.0)
      .order('total_valoracion', { ascending: false })
      .limit(10);

    console.log('🔥 Productos trending:', trendingProducts?.length || 0);

    // 5. Función de scoring para rankear productos
    const scoreProduct = (product, level) => {
      let score = 0;

      // Peso base según nivel
      if (level === 1) score += 70;
      if (level === 2) score += 20;
      if (level === 3) score += 10;

      // Bonus por calificación (40% del score)
      const ratingScore = (product.calificacion_promedio || 0) * 8;
      score += ratingScore;

      // Bonus por número de reseñas (30% del score)
      const reviewScore = Math.min((product.total_valoracion || 0) * 2, 30);
      score += reviewScore;

      // Bonus por etiquetas en común
      const productTags = (product.etiqueta_producto || []).map(et => et.nombre.toLowerCase());
      const commonTags = productTags.filter(tag => currentProductTags.includes(tag)).length;
      score += commonTags * 5;

      // Bonus por mismo rango de precio (±30%)
      const priceDiff = Math.abs(product.precio_base - currentProduct.precio_base);
      const priceThreshold = currentProduct.precio_base * 0.3;
      if (priceDiff <= priceThreshold) {
        score += 15;
      }

      // Bonus si es de la misma tienda
      if (product.tienda_id === currentProduct.tienda_id) {
        score += 10;
      }

      // Pequeña aleatorización para variedad (10%)
      score += Math.random() * 10;

      return score;
    };

    // 6. Combinar y rankear todos los productos
    const allProducts = [];

    // Agregar productos de nivel 1
    (sameCategoryProducts || []).forEach(p => {
      allProducts.push({ ...p, score: scoreProduct(p, 1), level: 1 });
    });

    // Agregar productos de nivel 2 (evitar duplicados)
    (sameStoreProducts || []).forEach(p => {
      if (!allProducts.find(ap => ap.id === p.id)) {
        allProducts.push({ ...p, score: scoreProduct(p, 2), level: 2 });
      }
    });

    // Agregar productos de nivel 3 (evitar duplicados)
    (trendingProducts || []).forEach(p => {
      if (!allProducts.find(ap => ap.id === p.id)) {
        allProducts.push({ ...p, score: scoreProduct(p, 3), level: 3 });
      }
    });

    console.log('📈 Total productos candidatos:', allProducts.length);

    // 7. Ordenar por score y tomar los mejores 8
    const rankedProducts = allProducts
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    console.log('✅ Productos sugeridos:', rankedProducts.length);

    // 8. Formatear respuesta (formato compatible con cardsproductos)
    const suggestions = rankedProducts.map(product => {
      // Ordenar imágenes por orden y tomar la primera
      const imagenes = (product.imagen_productos || [])
        .filter(img => img.activa)
        .sort((a, b) => (a.orden || 999) - (b.orden || 999));
      
      return {
        id: product.id,
        name: product.nombre,
        price: product.precio_base,
        rating: product.calificacion_promedio || 0,
        reviewCount: product.total_valoracion || 0,
        image: imagenes[0]?.url_imagen || '/assets/placeholder-product.jpg',
        storeId: product.tienda_id,
        categoryId: product.categoria_id,
        originalPrice: null,
        discount: 0,
        recommendationLevel: product.level,
        score: Math.round(product.score)
      };
    });

    return res.status(200).json({ 
      suggestions,
      metadata: {
        currentProductId: productId,
        totalCandidates: allProducts.length,
        distribution: {
          sameCategory: sameCategoryProducts?.length || 0,
          sameStore: sameStoreProducts?.length || 0,
          trending: trendingProducts?.length || 0
        }
      }
    });

  } catch (error) {
    console.error('❌ Error obteniendo sugerencias:', error);
    return res.status(500).json({ 
      error: 'Error del servidor',
      details: error.message 
    });
  }
}
