/**
 * API Route: /api/tiendas/[id]/update
 * 
 * Actualiza una tienda existente con todas sus relaciones
 * Invalida el cache de tienda y productos después de actualizar
 */

import { createClient } from '@supabase/supabase-js';
import { S3Client, DeleteObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { invalidateStoreCache, invalidateStoreProductsCache } from '../../../../backend/node-cache/dataCache.js';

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
  forcePathStyle: true, // Necesario para Contabo
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ success: false, error: 'Método no permitido' });
  }

  const { id } = req.query;
  const { tiendaData, tags, businessDays, logo } = req.body;

  if (!id) {
    return res.status(400).json({ success: false, error: 'ID de tienda requerido' });
  }

  try {
    console.log('📝 Iniciando actualización de tienda:', id);
    
    // 1. Actualizar datos básicos de la tienda
    const { data: tiendaActualizada, error: tiendaError } = await supabaseAdmin
      .from('tienda')
      .update({
        nombre_tienda: tiendaData.nombre_tienda,
        descripcion: tiendaData.descripcion,
        email_contacto: tiendaData.email_contacto,
        telefono_contacto: tiendaData.telefono_contacto,
        direccion: tiendaData.direccion,
        redes_sociales: tiendaData.redes_sociales
      })
      .eq('id', id)
      .select()
      .single();

    if (tiendaError) {
      console.error('❌ Error al actualizar tienda:', tiendaError);
      return res.status(500).json({ 
        success: false, 
        error: 'Error al actualizar tienda',
        details: tiendaError.message 
      });
    }

    console.log('✅ Tienda actualizada:', tiendaActualizada);

    // 2. Actualizar etiquetas (solo si se envían en el request)
    // Si tags es undefined, no se tocan las etiquetas existentes
    // Si tags es un array (vacío o con datos), se reemplazan todas
    if (tags !== undefined) {
      // Eliminar etiquetas existentes
      await supabaseAdmin
        .from('etiqueta_tienda')
        .delete()
        .eq('tienda_id', id);

      // Insertar nuevas etiquetas (si hay)
      if (tags.length > 0) {
        const etiquetasToInsert = tags.map(tag => ({
          tienda_id: id,
          nombre: tag.text,
          icono: tag.icon.id,
          color: tag.color
        }));

        const { error: etiquetasError } = await supabaseAdmin
          .from('etiqueta_tienda')
          .insert(etiquetasToInsert);

        if (etiquetasError) {
          console.error('⚠️ Error al actualizar etiquetas:', etiquetasError);
        } else {
          console.log('✅ Etiquetas actualizadas');
        }
      } else {
        console.log('✅ Etiquetas eliminadas (array vacío)');
      }
    } else {
      console.log('⏭️ Etiquetas no modificadas (no enviadas en request)');
    }

    // 3. Actualizar horarios (solo si se envían en el request)
    // Si businessDays es undefined, no se tocan los horarios existentes
    // Si businessDays es un array (vacío o con datos), se reemplazan todos
    if (businessDays !== undefined) {
      // Eliminar horarios existentes
      await supabaseAdmin
        .from('horario')
        .delete()
        .eq('tienda_id', id);

      // Mapeo de nombres de días a números (1-7)
      const dayNameToNumber = {
        'Lunes': 1,
        'Martes': 2,
        'Miércoles': 3,
        'Jueves': 4,
        'Viernes': 5,
        'Sábado': 6,
        'Domingo': 7
      };

      // Insertar nuevos horarios
      const horariosToInsert = businessDays
        .map(day => {
          const diaSemana = dayNameToNumber[day.label];
          
          return {
            tienda_id: id,
            dia_semana: diaSemana,
            apertura: day.openTime,
            cierre: day.closeTime,
            cerrado: day.closed || !day.selected
          };
        });

      if (horariosToInsert.length > 0) {
        const { error: horariosError } = await supabaseAdmin
          .from('horario')
          .insert(horariosToInsert);

        if (horariosError) {
          console.error('⚠️ Error al actualizar horarios:', horariosError);
        } else {
          console.log('✅ Horarios actualizados');
        }
      } else {
        console.log('✅ Horarios eliminados (array vacío)');
      }
    } else {
      console.log('⏭️ Horarios no modificados (no enviados en request)');
    }

    // 4. Manejar actualización del logo
    if (logo) {
      console.log('� [UPDATE] Logo recibido:', logo);
      console.log('🖼️ Procesando actualización de logo...');
      
      // Obtener logo actual de la base de datos
      const { data: imagenActual, error: imagenError } = await supabaseAdmin
        .from('imagen_tienda')
        .select('*')
        .eq('tienda_id', id)
        .eq('tipo_imagen', 'logo')
        .single();

      console.log('🔍 [UPDATE] Imagen actual en BD:', imagenActual);

      // Si hay un logo nuevo diferente al actual
      const logoHaCambiado = imagenActual && imagenActual.url_imagen !== logo;
      
      console.log('🔍 [UPDATE] ¿Logo ha cambiado?:', logoHaCambiado);
      console.log('🔍 [UPDATE] URL actual:', imagenActual?.url_imagen);
      console.log('🔍 [UPDATE] URL nueva:', logo);
      
      if (logoHaCambiado) {
        console.log('🔄 El logo ha cambiado, actualizando...');
        
        // Extraer la key del logo anterior de Contabo para eliminarlo
        try {
          const urlAnterior = imagenActual.url_imagen;
          // URL format: https://usc1.contabostorage.com/{tenant_id}:{bucket_name}/{key}
          // Ejemplo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1768871858111-996450790.png
          
          const urlParts = urlAnterior.split('/');
          // urlParts[3] = "12552a4c7eec483c95e0775164233023:paseocomercio"
          const tenantAndBucket = urlParts[3];
          const [tenantId, bucketName] = tenantAndBucket.split(':');
          
          // El key es todo después del bucket
          const key = urlParts.slice(4).join('/');
          
          console.log('🗑️ Intentando eliminar imagen anterior de Contabo:');
          console.log('   - URL completa:', urlAnterior);
          console.log('   - Bucket:', bucketName);
          console.log('   - Key:', key);
          
          // Eliminar imagen anterior de Contabo
          const deleteCommand = new DeleteObjectCommand({
            Bucket: bucketName,
            Key: key
          });
          
          const deleteResult = await s3Client.send(deleteCommand);
          console.log('✅ Comando DELETE enviado a Contabo');
          console.log('📋 Respuesta de Contabo:', JSON.stringify(deleteResult, null, 2));
          console.log('📋 DeleteMarker:', deleteResult.DeleteMarker);
          console.log('📋 VersionId:', deleteResult.VersionId);
          
          // Verificar si realmente se eliminó intentando acceder
          console.log('🔍 Verificando eliminación...');
        } catch (deleteError) {
          console.error('❌ Error al eliminar logo anterior de Contabo:', deleteError);
          console.error('❌ Error name:', deleteError.name);
          console.error('❌ Error message:', deleteError.message);
          console.error('❌ Error code:', deleteError.Code);
          // Continuar aunque falle la eliminación
        }
        
        // ACTUALIZAR el registro existente en lugar de eliminarlo y crear uno nuevo
        console.log('🔄 Actualizando URL del logo en la base de datos...');
        const { error: updateError } = await supabaseAdmin
          .from('imagen_tienda')
          .update({
            url_imagen: logo,
            fecha_subida: new Date().toISOString()
          })
          .eq('id_imagen', imagenActual.id_imagen);
        
        if (updateError) {
          console.error('⚠️ Error al actualizar logo:', updateError);
        } else {
          console.log('✅ URL del logo actualizada en la base de datos');
        }
      } else if (!imagenActual) {
        // Si no existe un logo, crear uno nuevo
        console.log('🆕 Creando nuevo registro de logo...');
        const { error: insertError } = await supabaseAdmin
          .from('imagen_tienda')
          .insert({
            tienda_id: id,
            url_imagen: logo,
            tipo_imagen: 'logo',
            activa: true
          });
        
        if (insertError) {
          console.error('⚠️ Error al insertar nuevo logo:', insertError);
        } else {
          console.log('✅ Nuevo logo registrado en la base de datos');
        }
      } else {
        console.log('⏭️ Logo no cambió, manteniendo el actual');
      }
    }

    // ✅ INVALIDAR CACHE: La tienda y sus productos han sido actualizados
    invalidateStoreCache(parseInt(id));
    invalidateStoreProductsCache(parseInt(id));
    console.log(`✅ [CACHE INVALIDATE] Tienda #${id} y sus productos invalidados`);

    return res.status(200).json({
      success: true,
      message: 'Tienda actualizada exitosamente',
      data: tiendaActualizada
    });

  } catch (error) {
    console.error('❌ Error en la actualización:', error);
    return res.status(500).json({
      success: false,
      error: 'Error al actualizar la tienda',
      details: error.message
    });
  }
}
