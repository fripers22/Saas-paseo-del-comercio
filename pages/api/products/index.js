/**
 * API Route: /api/products (INDEX)
 *
 * ⚠️ DEPRECADO: Este endpoint ahora está en /api/cardsproductos
 *
 * Esta ruta ahora redirige a /api/cardsproductos para mantener
 * compatibilidad con código legacy.
 *
 * Por favor usa /api/cardsproductos en lugar de /api/products
 * para obtener listados simples de productos.
 */

import { createClient } from "@supabase/supabase-js";

// Cliente admin de Supabase (bypasea RLS para consultas públicas)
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

// Ya no usamos mapeo hardcodeado, las plazoletas crean categorías con su propio nombre
// El trigger de la BD sincroniza automáticamente plazoleta.nombre → categoria.nombre

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const {
      category,
      storeId,
      status = "publicado",
      limit = 500,
      offset = 0,
    } = req.body; // ✅ Límite aumentado a 500

    // Si se proporciona una categoría como string, buscar su ID numérico
    let categoriaId = null;
    if (category) {
      // Si ya es un número, usarlo directamente
      if (typeof category === "number" || !isNaN(parseInt(category))) {
        categoriaId = parseInt(category);
      } else {
        // Es un string, buscar el ID de la categoría usando el nombre exacto
        const { data: categoriaData, error: catError } = await supabaseAdmin
          .from("categoria")
          .select("id")
          .ilike("nombre", category)
          .eq("activa", true)
          .limit(1)
          .single();

        if (catError) {
          // Si no se encuentra, no filtrar por categoría
          categoriaId = null;
        } else {
          categoriaId = categoriaData.id;
        }
      }
    }

    // Construir query base - SOLO campos necesarios para las cards
    // Cards muestran: imagen, nombre, precio, rating, reviewCount
    // También incluimos tienda_id para filtrar por tienda en el cliente
    let query = supabaseAdmin
      .from("producto")
      .select(
        `
        id,
        nombre,
        precio_base,
        calificacion_promedio,
        total_valoracion,
        tienda_id,
        imagen_productos!left (
          url_imagen,
          orden
        )
      `,
      )
      .eq("estado_producto", status)
      .eq("imagen_productos.activa", true);

    // Aplicar filtros opcionales
    if (categoriaId) {
      query = query.eq("categoria_id", categoriaId);
    }

    if (storeId) {
      query = query.eq("tienda_id", storeId);
    }

    // Aplicar paginación
    query = query.range(offset, offset + limit - 1);

    // Ejecutar query
    const { data, error } = await query;

    if (error) {
      console.error("Error en query de productos:", error);
      return res.status(500).json({
        error: "Error al obtener productos",
        details: error.message,
      });
    }

    // Mapear datos de Supabase a formato esperado por frontend
    // Filtramos activas en BD, ordenamos y tomamos primera en JS
    const products = data.map((product) => {
      // Ordenar por 'orden' y tomar la primera
      const imagenes = (product.imagen_productos || []).sort(
        (a, b) => (a.orden || 999) - (b.orden || 999),
      );

      const imagenPrincipal = imagenes[0] || null;

      return {
        id: product.id,
        name: product.nombre,
        price: product.precio_base,
        rating: product.calificacion_promedio || 0,
        reviewCount: product.total_valoracion || 0,
        // ✅ Devolver objeto completo con variantes para optimización
        image: imagenPrincipal ? {
          url_imagen: imagenPrincipal.url_imagen,
          url_thumb: imagenPrincipal.url_thumb,
          url_medium: imagenPrincipal.url_medium,
          url_large: imagenPrincipal.url_large,
        } : "/assets/placeholder-product.jpg",
        storeId: product.tienda_id, // Necesario para filtrar por tienda
        // Campos de descuento en null para uso futuro
        originalPrice: null,
        discount: 0,
      };
    });

    return res.status(200).json({
      success: true,
      products,
      total: products.length,
    });
  } catch (error) {
    console.error("Error en /api/products:", error);
    return res.status(500).json({
      error: "Error interno del servidor",
      details: error.message,
    });
  }
}
