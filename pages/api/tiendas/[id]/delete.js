/**
 * API Route: /api/tiendas/[id]/delete
 * 
 * Elimina una tienda y todos sus datos relacionados
 * - Productos asociados
 * - Horarios
 * - Etiquetas
 * - Imágenes (BD y Contabo S3)
 * - Registro de la tienda
 */

import { createClient } from '@supabase/supabase-js';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';

// Cliente admin de Supabase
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

// Cliente S3 de Contabo
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-central-1',
  endpoint: process.env.S3_ENDPOINT_URL || 'https://usc1.contabostorage.com',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ success: false, error: 'Método no permitido' });
  }

  const { id } = req.query;
  const { userId } = req.body; // ID del usuario para verificar propiedad

  if (!id) {
    return res.status(400).json({ success: false, error: 'ID de tienda requerido' });
  }

  if (!userId) {
    return res.status(400).json({ success: false, error: 'ID de usuario requerido' });
  }

  try {
    console.log('🗑️ Iniciando eliminación de tienda:', id);
    
    // 1. Verificar que la tienda pertenece al usuario
    const { data: tienda, error: tiendaError } = await supabaseAdmin
      .from('tienda')
      .select('id, id_propietario, nombre_tienda')
      .eq('id', id)
      .single();

    if (tiendaError || !tienda) {
      return res.status(404).json({ 
        success: false, 
        error: 'Tienda no encontrada' 
      });
    }

    if (tienda.id_propietario !== parseInt(userId)) {
      return res.status(403).json({ 
        success: false, 
        error: 'No tienes permisos para eliminar esta tienda' 
      });
    }

    console.log('✅ Tienda verificada:', tienda.nombre_tienda);

    // 2. Eliminar imágenes de Contabo S3 y registros de BD
    console.log('🖼️ Eliminando imágenes...');
    const { data: imagenes } = await supabaseAdmin
      .from('imagen_tienda')
      .select('*')
      .eq('tienda_id', id);

    if (imagenes && imagenes.length > 0) {
      for (const imagen of imagenes) {
        try {
          // Extraer bucket y key de la URL
          const urlParts = imagen.url_imagen.split('/');
          const tenantAndBucket = urlParts[3];
          const [, bucketName] = tenantAndBucket.split(':');
          const key = urlParts.slice(4).join('/');

          // Eliminar de Contabo
          const deleteCommand = new DeleteObjectCommand({
            Bucket: bucketName,
            Key: key
          });
          
          await s3Client.send(deleteCommand);
          console.log(`✅ Imagen eliminada de Contabo: ${key}`);
        } catch (error) {
          console.error('⚠️ Error al eliminar imagen de Contabo:', error);
          // Continuar con las demás
        }
      }

      // Eliminar registros de imágenes de la BD
      await supabaseAdmin
        .from('imagen_tienda')
        .delete()
        .eq('tienda_id', id);
      
      console.log('✅ Registros de imágenes eliminados de BD');
    }

    // 3. Eliminar productos asociados
    console.log('📦 Eliminando productos...');
    const { error: productosError } = await supabaseAdmin
      .from('producto')
      .delete()
      .eq('tienda_id', id);

    if (productosError) {
      console.error('⚠️ Error al eliminar productos:', productosError);
    } else {
      console.log('✅ Productos eliminados');
    }

    // 4. Eliminar horarios
    console.log('🕒 Eliminando horarios...');
    const { error: horariosError } = await supabaseAdmin
      .from('horario')
      .delete()
      .eq('tienda_id', id);

    if (horariosError) {
      console.error('⚠️ Error al eliminar horarios:', horariosError);
    } else {
      console.log('✅ Horarios eliminados');
    }

    // 5. Eliminar etiquetas
    console.log('🏷️ Eliminando etiquetas...');
    const { error: etiquetasError } = await supabaseAdmin
      .from('etiqueta_tienda')
      .delete()
      .eq('tienda_id', id);

    if (etiquetasError) {
      console.error('⚠️ Error al eliminar etiquetas:', etiquetasError);
    } else {
      console.log('✅ Etiquetas eliminadas');
    }

    // 6. Eliminar estadísticas históricas de la tienda
    console.log('📊 Eliminando estadísticas históricas...');
    const { error: estadisticasError } = await supabaseAdmin
      .from('estadisticas_diarias')
      .delete()
      .eq('tienda_id', id);

    if (estadisticasError) {
      console.error('⚠️ Error al eliminar estadísticas:', estadisticasError);
    } else {
      console.log('✅ Estadísticas históricas eliminadas');
    }

    // 7. Eliminar miembros de la tienda
    console.log('👥 Eliminando miembros...');
    const { error: miembrosError } = await supabaseAdmin
      .from('miembros_tienda')
      .delete()
      .eq('tienda_id', id);

    if (miembrosError) {
      console.error('⚠️ Error al eliminar miembros:', miembrosError);
    } else {
      console.log('✅ Miembros eliminados');
    }

    // 8. Eliminar registro de la tienda
    console.log('🏪 Eliminando registro de tienda...');
    const { error: deleteTiendaError } = await supabaseAdmin
      .from('tienda')
      .delete()
      .eq('id', id);

    if (deleteTiendaError) {
      console.error('❌ Error al eliminar tienda:', deleteTiendaError);
      return res.status(500).json({ 
        success: false, 
        error: 'Error al eliminar la tienda',
        details: deleteTiendaError.message 
      });
    }

    console.log('✅ Tienda eliminada completamente');

    return res.status(200).json({
      success: true,
      message: 'Tienda eliminada exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/tiendas/[id]/delete:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
