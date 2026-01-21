/**
 * API: /api/products/[id]/reviews
 * Maneja reseñas de productos (GET y POST)
 */

import { createClient } from '@supabase/supabase-js';
import formidable from 'formidable';
import imageStorageService from '../../../../backend/contabo_images/service.js';
import { createMultipleImagenesValoracion } from '../../../../backend/supabase/models/imagenes/ImagenValoracionProducto.model.js';
import fs from 'fs';

// Estados válidos para valoraciones
const ESTADO_VALORACION = {
  PUBLICADO: 'publicado',
  REPORTADO: 'reportado',
  ELIMINADO: 'eliminado'
};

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

// Desactivar el parser de body de Next.js para manejar multipart/form-data
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const { id: productId, user_clerk_id } = req.query;

  if (!productId) {
    return res.status(400).json({ error: 'ID de producto requerido' });
  }

  try {
    if (req.method === 'GET') {
      // Si se pasa user_clerk_id, retornar solo la reseña de ese usuario
      if (user_clerk_id) {
        // Obtener usuario por clerk_user_id
        const { data: usuarios } = await supabaseAdmin
          .from('usuario')
          .select('id')
          .eq('clerk_user_id', user_clerk_id)
          .single();

        if (!usuarios) {
          return res.status(200).json({ review: null });
        }

        // Buscar reseña del usuario para este producto
        const { data: userReview, error: reviewError } = await supabaseAdmin
          .from('valoracion_producto')
          .select(`
            id,
            calificacion,
            comentario,
            fecha_creacion,
            usuario_id
          `)
          .eq('producto_id', productId)
          .eq('usuario_id', usuarios.id)
          .single();

        if (reviewError || !userReview) {
          return res.status(200).json({ review: null });
        }

        // Obtener imágenes de esta reseña
        const { data: imagenes } = await supabaseAdmin
          .from('imagen_valoracion_producto')
          .select('url_imagen')
          .eq('valoracion_id', userReview.id)
          .eq('activa', true)
          .order('orden', { ascending: true });

        return res.status(200).json({ 
          review: { 
            ...userReview, 
            imagenes: (imagenes || []).map(img => img.url_imagen) 
          } 
        });
      }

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
        .eq('estado_valoracion', ESTADO_VALORACION.PUBLICADO)
        .order('fecha_creacion', { ascending: false });

      if (error) throw error;

      // Obtener imágenes de todas las valoraciones
      const reviewIds = (reviews || []).map(r => r.id);
      let imagenesMap = {};
      
      if (reviewIds.length > 0) {
        const { data: imagenes, error: imgError } = await supabaseAdmin
          .from('imagen_valoracion_producto')
          .select('*')
          .in('valoracion_id', reviewIds)
          .eq('activa', true)
          .order('orden', { ascending: true });

        if (!imgError && imagenes) {
          // Agrupar imágenes por valoracion_id
          imagenes.forEach(img => {
            if (!imagenesMap[img.valoracion_id]) {
              imagenesMap[img.valoracion_id] = [];
            }
            imagenesMap[img.valoracion_id].push(img.url_imagen);
          });
        }
      }

      // Agregar imágenes a cada review
      const reviewsWithImages = (reviews || []).map(review => ({
        ...review,
        imagenes: imagenesMap[review.id] || []
      }));

      // Ordenar: primero las que tienen imágenes, luego las demás
      reviewsWithImages.sort((a, b) => {
        const aHasImages = a.imagenes.length > 0 ? 1 : 0;
        const bHasImages = b.imagenes.length > 0 ? 1 : 0;
        return bHasImages - aHasImages;
      });

      return res.status(200).json({ reviews: reviewsWithImages });
    }

    if (req.method === 'POST') {
      // Parse form data con formidable
      const form = formidable({
        multiples: true,
        maxFileSize: 5 * 1024 * 1024, // 5MB por imagen
        maxFiles: 4,
        keepExtensions: true,
      });

      const [fields, files] = await new Promise((resolve, reject) => {
        form.parse(req, (err, fields, files) => {
          if (err) reject(err);
          resolve([fields, files]);
        });
      });

      const clerk_user_id = fields.clerk_user_id?.[0] || fields.clerk_user_id;
      const calificacion = parseInt(fields.calificacion?.[0] || fields.calificacion);
      const comentario = fields.comentario?.[0] || fields.comentario;
      const nombre_usuario = fields.nombre_usuario?.[0] || fields.nombre_usuario;

      console.log('📝 POST Review - Datos recibidos:', { 
        producto_id: productId, 
        clerk_user_id, 
        calificacion, 
        nombre_usuario,
        comentario_length: comentario?.length 
      });

      // Validar autenticación
      if (!clerk_user_id) {
        return res.status(401).json({ error: 'Debes estar logueado para agregar una reseña' });
      }

      // Validaciones
      if (!calificacion || calificacion < 1 || calificacion > 5) {
        return res.status(400).json({ error: 'Calificación debe estar entre 1 y 5' });
      }

      if (!comentario || comentario.trim().length < 10) {
        return res.status(400).json({ error: 'El comentario debe tener al menos 10 caracteres' });
      }

      // Obtener usuario de la BD usando clerk_user_id
      console.log('🔍 Buscando usuario con clerk_user_id:', clerk_user_id);
      
      const { data: usuarios, error: userError } = await supabaseAdmin
        .from('usuario')
        .select('id, nombre_completo')
        .eq('clerk_user_id', clerk_user_id);

      if (userError) {
        console.error('❌ Error buscando usuario:', userError);
        return res.status(500).json({ error: 'Error buscando usuario', details: userError.message });
      }

      if (!usuarios || usuarios.length === 0) {
        console.error('❌ Usuario no encontrado en BD');
        return res.status(404).json({ error: 'Usuario no encontrado. Por favor, completa tu registro.' });
      }

      const usuario = usuarios[0];
      console.log('✅ Usuario encontrado:', { id: usuario.id, nombre: usuario.nombre_completo });

      // Verificar si el usuario ya tiene una reseña para este producto
      const { data: existingReview } = await supabaseAdmin
        .from('valoracion_producto')
        .select('id')
        .eq('producto_id', parseInt(productId))
        .eq('usuario_id', usuario.id)
        .single();

      let reviewId;
      let isUpdate = false;

      if (existingReview) {
        // Actualizar reseña existente
        console.log('🔄 Actualizando reseña existente:', existingReview.id);
        isUpdate = true;
        reviewId = existingReview.id;

        const { error: updateError } = await supabaseAdmin
          .from('valoracion_producto')
          .update({
            calificacion: parseInt(calificacion),
            comentario: comentario.trim(),
            fecha_creacion: new Date().toISOString() // Actualizar fecha
          })
          .eq('id', reviewId);

        if (updateError) {
          console.error('❌ Error actualizando reseña:', updateError);
          throw updateError;
        }

        console.log('✅ Reseña actualizada');

        // Desactivar imágenes anteriores
        await supabaseAdmin
          .from('imagen_valoracion_producto')
          .update({ activa: false })
          .eq('valoracion_id', reviewId);

      } else {
        // Insertar nueva reseña
        console.log('💾 Insertando nueva reseña...');

        const { data: newReview, error: insertError } = await supabaseAdmin
          .from('valoracion_producto')
          .insert([{
            producto_id: parseInt(productId),
            usuario_id: usuario.id,
            calificacion: parseInt(calificacion),
            comentario: comentario.trim(),
            estado_valoracion: ESTADO_VALORACION.PUBLICADO
          }])
          .select();

        if (insertError) {
          console.error('❌ Error insertando reseña:', insertError);
          throw insertError;
        }

        console.log('✅ Reseña insertada:', newReview);
        reviewId = newReview[0].id;
      }

      // 2. Subir imágenes a Contabo si existen
      const imageUrls = [];
      if (files.images) {
        const imageFiles = Array.isArray(files.images) ? files.images : [files.images];
        console.log(`📸 Subiendo ${imageFiles.length} imágenes a Contabo...`);

        for (const imageFile of imageFiles) {
          try {
            // Leer el archivo
            const fileBuffer = fs.readFileSync(imageFile.filepath);
            
            // Subir usando el servicio de Contabo
            const result = await imageStorageService.uploadImage(
              fileBuffer,
              'reviews', // Carpeta para reviews
              {
                fileName: `review_${reviewId}_${Date.now()}`,
                mimeType: imageFile.mimetype,
                makePublic: true
              }
            );
            
            if (result.success && result.url) {
              imageUrls.push(result.url);
              console.log('✅ Imagen subida:', result.url);
            } else {
              console.error('❌ Error en resultado:', result.error);
            }
            
            // Limpiar archivo temporal
            fs.unlinkSync(imageFile.filepath);
          } catch (imgError) {
            console.error('❌ Error subiendo imagen:', imgError);
            // Continuar con las demás imágenes
          }
        }

        // Guardar URLs en la BD
        if (imageUrls.length > 0) {
          try {
            await createMultipleImagenesValoracion(reviewId, imageUrls);
            console.log(`✅ ${imageUrls.length} imágenes guardadas en BD`);
          } catch (imgError) {
            console.error('❌ Error guardando imágenes en BD:', imgError);
          }
        }
      }

      // 3. Calcular nuevo promedio y total
      const { data: stats, error: statsError } = await supabaseAdmin
        .from('valoracion_producto')
        .select('calificacion')
        .eq('producto_id', productId)
        .eq('estado_valoracion', ESTADO_VALORACION.PUBLICADO);

      if (statsError) {
        console.error('❌ Error obteniendo estadísticas:', statsError);
        throw statsError;
      }

      const totalReviews = stats.length;
      const avgRating = totalReviews > 0 ? stats.reduce((sum, r) => sum + r.calificacion, 0) / totalReviews : 0;

      console.log('📊 Estadísticas calculadas:', { totalReviews, avgRating });

      // 4. Actualizar producto
      const { error: updateError } = await supabaseAdmin
        .from('producto')
        .update({
          calificacion_promedio: parseFloat(avgRating.toFixed(1)),
          total_valoracion: totalReviews
        })
        .eq('id', productId);

      if (updateError) {
        console.error('❌ Error actualizando producto:', updateError);
        throw updateError;
      }

      console.log('✅ Producto actualizado correctamente');

      // Obtener la reseña completa para retornar
      const { data: finalReview } = await supabaseAdmin
        .from('valoracion_producto')
        .select('*')
        .eq('id', reviewId)
        .single();

      return res.status(201).json({
        success: true,
        review: { ...finalReview, imagenes: imageUrls },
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
