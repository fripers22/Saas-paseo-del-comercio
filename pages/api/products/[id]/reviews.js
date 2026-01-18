/**
 * API: /api/products/[id]/reviews
 * Maneja reseñas de productos (GET y POST)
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

  if (!productId) {
    return res.status(400).json({ error: 'ID de producto requerido' });
  }

  try {
    if (req.method === 'GET') {
      // Obtener reseñas aprobadas del producto
      const { data: reviews, error } = await supabaseAdmin
        .from('valoracion_producto')
        .select(`
          id,
          calificacion,
          comentario,
          fecha_creacion,
          usuario_id,
          usuario:usuario_id (
            nombre_completo,
            email
          )
        `)
        .eq('producto_id', productId)
        .eq('estado_valoracion', 'publicado')
        .order('fecha_creacion', { ascending: false });

      if (error) throw error;

      return res.status(200).json({ reviews: reviews || [] });
    }

    if (req.method === 'POST') {
      const { usuario_id, calificacion, comentario, nombre_usuario } = req.body;

      // Validaciones
      if (!calificacion || calificacion < 1 || calificacion > 5) {
        return res.status(400).json({ error: 'Calificación debe estar entre 1 y 5' });
      }

      if (!comentario || comentario.trim().length < 10) {
        return res.status(400).json({ error: 'El comentario debe tener al menos 10 caracteres' });
      }

      if (!nombre_usuario || nombre_usuario.trim().length < 2) {
        return res.status(400).json({ error: 'Ingresa tu nombre' });
      }

      // Obtener o crear usuario anónimo
      let finalUserId = usuario_id;
      
      if (!finalUserId) {
        // Buscar usuario anónimo o crear uno
        const { data: anonUser, error: anonError } = await supabaseAdmin
          .from('usuario')
          .select('id')
          .eq('email', 'anonimo@reviews.local')
          .single();

        if (anonUser) {
          finalUserId = anonUser.id;
        } else {
          // Crear usuario anónimo
          const { data: newAnon, error: createError } = await supabaseAdmin
            .from('usuario')
            .insert([{
              nombre_completo: 'Usuario Anónimo',
              email: 'anonimo@reviews.local',
              contrasena: 'N/A'
            }])
            .select('id')
            .single();

          if (createError) {
            console.error('Error creando usuario anónimo:', createError);
            return res.status(500).json({ error: 'Error al procesar usuario' });
          }
          
          finalUserId = newAnon.id;
        }
      }

      // 1. Insertar reseña
      const { data: newReview, error: insertError } = await supabaseAdmin
        .from('valoracion_producto')
        .insert([{
          producto_id: parseInt(productId),
          usuario_id: finalUserId,
          calificacion: parseInt(calificacion),
          comentario: comentario.trim(),
          estado_valoracion: 'publicado' // Publicar automáticamente
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      // 2. Calcular nuevo promedio y total
      const { data: stats, error: statsError } = await supabaseAdmin
        .from('valoracion_producto')
        .select('calificacion')
        .eq('producto_id', productId)
        .eq('estado_valoracion', 'publicado');

      if (statsError) throw statsError;

      const totalReviews = stats.length;
      const avgRating = stats.reduce((sum, r) => sum + r.calificacion, 0) / totalReviews;

      // 3. Actualizar producto
      const { error: updateError } = await supabaseAdmin
        .from('producto')
        .update({
          calificacion_promedio: parseFloat(avgRating.toFixed(1)),
          total_valoracion: totalReviews
        })
        .eq('id', productId);

      if (updateError) throw updateError;

      return res.status(201).json({
        success: true,
        review: newReview,
        stats: {
          totalReviews,
          avgRating: parseFloat(avgRating.toFixed(1))
        }
      });
    }

    return res.status(405).json({ error: 'Método no permitido' });

  } catch (error) {
    console.error('Error en API reviews:', error);
    return res.status(500).json({ 
      error: 'Error del servidor',
      details: error.message 
    });
  }
}
