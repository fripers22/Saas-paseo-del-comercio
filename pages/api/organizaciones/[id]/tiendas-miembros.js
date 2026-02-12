/**
 * =========================================
 * API ROUTE: /api/organizaciones/[id]/tiendas-miembros
 * =========================================
 * 
 * Obtiene las tiendas de los miembros activos de una organización
 * 
 * @method GET
 * @param {string} id - ID de la organización
 * @returns {Array} Lista de tiendas con nombre, logo e id
 */

import { supabaseAdmin } from '../../../../backend/supabase/config/supabase.client.config.js';
import { ESTADO_MIEMBRO } from '../../../../backend/supabase/models/organizacion/MiembroOrganizacion.model.js';
import { getAuth } from '@clerk/nextjs/server';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido' 
    });
  }

  try {
    // 1. Verificar autenticación
    const { userId: clerkUserId } = getAuth(req);
    
    if (!clerkUserId) {
      return res.status(401).json({
        success: false,
        error: 'No autenticado'
      });
    }

    const { id: organizacionId } = req.query;

    if (!organizacionId) {
      return res.status(400).json({
        success: false,
        error: 'ID de organización requerido'
      });
    }

    // 1.5 Obtener información de la organización para incluir al anfitrión
    const { data: organizacion, error: errorOrg } = await supabaseAdmin
      .from('organizacion')
      .select('anfitrion_id, email_anfitrion')
      .eq('id', organizacionId)
      .single();

    if (errorOrg) {
      throw errorOrg;
    }

    const anfitrionId = organizacion?.anfitrion_id;

    // 2. Obtener miembros activos
    const { data: miembrosActivos, error: errorMiembros } = await supabaseAdmin
      .from('miembros_organizacion')
      .select('id, usuario_id, nombre, email')
      .eq('organizacion_id', organizacionId)
      .eq('estado', ESTADO_MIEMBRO.ACTIVO)  // Usar la constante correcta
      .order('fecha_invitacion', { ascending: false });

    if (errorMiembros) {
      throw errorMiembros;
    }

    // 3. Para cada miembro, obtener sus tiendas
    const tiendas = [];
    
    for (const miembro of miembrosActivos || []) {
      if (!miembro.usuario_id) {
        continue;
      }

      // Obtener tiendas del usuario
      const { data: tiendasUsuario, error: errorTiendas } = await supabaseAdmin
        .from('tienda')
        .select(`
          id,
          nombre_tienda,
          imagen_tienda!tienda_id (
            url_imagen,
            tipo_imagen,
            activa
          )
        `)
        .eq('id_propietario', miembro.usuario_id);

      if (errorTiendas) {
        continue;
      }

      // Procesar cada tienda del usuario
      for (const tienda of tiendasUsuario || []) {
        // Obtener logo (primera imagen activa de tipo 'logo')
        const logo = Array.isArray(tienda.imagen_tienda)
          ? tienda.imagen_tienda.find(img => img.activa && img.tipo_imagen === 'logo')
          : null;
        
        console.log('🏪 [tiendas-miembros] Procesando tienda:', {
          id: tienda.id,
          nombre: tienda.nombre_tienda,
          tieneImagenes: Array.isArray(tienda.imagen_tienda),
          cantidadImagenes: tienda.imagen_tienda?.length || 0,
          tipoLogo: logo ? 'Encontrado' : 'No encontrado',
          logo_url: logo?.url_imagen?.substring(0, 80)
        });

        tiendas.push({
          id: tienda.id,
          nombre: tienda.nombre_tienda,
          logo_url: logo?.url_imagen || null,
          propietario: {
            nombre: miembro.nombre,
            email: miembro.email,
            usuario_id: miembro.usuario_id
          }
        });
      }
    }

    // 4. Agregar tiendas del anfitrión si existe
    if (anfitrionId) {
      const { data: tiendasAnfitrion, error: errorTiendasAnfitrion } = await supabaseAdmin
        .from('tienda')
        .select(`
          id,
          nombre_tienda,
          imagen_tienda!tienda_id (
            url_imagen,
            tipo_imagen,
            activa
          )
        `)
        .eq('id_propietario', anfitrionId);

      if (!errorTiendasAnfitrion && tiendasAnfitrion) {
        // Obtener nombre del anfitrión
        const { data: usuarioAnfitrion } = await supabaseAdmin
          .from('usuario')
          .select('nombre_completo, email')
          .eq('id', anfitrionId)
          .single();

        for (const tienda of tiendasAnfitrion) {
          const logo = Array.isArray(tienda.imagen_tienda)
            ? tienda.imagen_tienda.find(img => img.activa && img.tipo_imagen === 'logo')
            : null;

          tiendas.push({
            id: tienda.id,
            nombre: tienda.nombre_tienda,
            logo_url: logo?.url_imagen || null,
            propietario: {
              nombre: usuarioAnfitrion?.nombre_completo || organizacion.email_anfitrion,
              email: usuarioAnfitrion?.email || organizacion.email_anfitrion,
              usuario_id: anfitrionId,
              es_anfitrion: true
            }
          });
        }
      }
    }

    return res.status(200).json({
      success: true,
      data: tiendas,
      count: tiendas.length
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error al obtener tiendas de miembros',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
