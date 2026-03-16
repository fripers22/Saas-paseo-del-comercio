/**
 * =========================================
 * API ROUTE: /api/organizaciones/[id]/tiendas-publico
 * =========================================
 * 
 * Obtiene las tiendas de los miembros activos de una organización (PÚBLICO)
 * Versión pública de tiendas-miembros sin requierir autenticación
 * Retorna tiendas con transformación completa incluyendo imágenes
 * 
 * @method GET
 * @param {string} id - ID de la organización
 * @returns {Array} Lista de tiendas con estructura completa
 */

import { supabaseAdmin } from '../../../../backend/supabase/config/supabase.client.config.js';
import { ESTADO_MIEMBRO } from '../../../../backend/supabase/models/organizacion/MiembroOrganizacion.model.js';
import { getImagenesByTienda } from '../../../../backend/supabase/models/imagenes/ImagenTienda.model.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido' 
    });
  }

  try {
    const { id: organizacionId } = req.query;

    if (!organizacionId) {
      return res.status(400).json({
        success: false,
        error: 'ID de organización requerido'
      });
    }

    // 1. Obtener información de la organización para incluir al anfitrión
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
      .eq('estado', ESTADO_MIEMBRO.ACTIVO)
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

      const { data: tiendasUsuario, error: errorTiendas } = await supabaseAdmin
        .from('tienda')
        .select('*')
        .eq('id_propietario', miembro.usuario_id);

      if (errorTiendas) {
        continue;
      }

      for (const tienda of tiendasUsuario || []) {
        const tiendaTransformada = await transformarTiendaParaFrontend(tienda);
        tiendas.push(tiendaTransformada);
      }
    }

    // 4. Agregar tiendas del anfitrión si existe
    if (anfitrionId) {
      const { data: tiendasAnfitrion, error: errorTiendasAnfitrion } = await supabaseAdmin
        .from('tienda')
        .select('*')
        .eq('id_propietario', anfitrionId);

      if (!errorTiendasAnfitrion && tiendasAnfitrion) {
        for (const tienda of tiendasAnfitrion) {
          const tiendaTransformada = await transformarTiendaParaFrontend(tienda);
          tiendas.push(tiendaTransformada);
        }
      }
    }

    return res.status(200).json({
      success: true,
      data: tiendas,
      count: tiendas.length
    });

  } catch (error) {
    console.error('❌ Error en /api/organizaciones/[id]/tiendas-publico:', error);
    return res.status(500).json({
      success: false,
      error: 'Error al obtener tiendas de miembros',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

/**
 * Transforma los datos de una tienda de la base de datos al formato esperado por el frontend
 * @param {Object} tienda - Datos de la tienda desde DB
 * @returns {Promise<Object>} Tienda en formato frontend
 */
async function transformarTiendaParaFrontend(tienda) {
  if (!tienda) {
    return {
      id: '0',
      name: 'Tienda no disponible',
      description: 'Información no disponible',
      category: 'General',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png',
      brandIcon: '/assets/brand-icons/nike.png',
      showBrandIcon: true,
      slug: 'tienda-no-disponible',
      isActive: false,
      rating: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      email: 'no-disponible@tienda.com',
      phone: '',
      address: '',
      views: 0,
      followers: 0,
      organizacionId: '0',
      anfitrionId: '0',
    };
  }

  try {
    // Obtener imágenes de la tienda desde la base de datos
    const imagenes = await getImagenesByTienda(tienda.id);

    // Filtrar imágenes activas
    const imagenesActivas = imagenes.filter((img) => img.activa === true);

    // Buscar imagen de tipo logo activa
    const imagenLogo =
      imagenesActivas.find((img) => img.tipo_imagen === 'logo') ||
      imagenesActivas[0] ||
      imagenes[0];

    // URL del logo real o default
    const logoUrl = imagenLogo?.url_imagen || '/assets/brand-icons/nike.png';
    const brandIcon = imagenLogo?.url_imagen || '/assets/brand-icons/nike.png';

    console.log(`📸 Tienda ${tienda.id}:`, {
      totalImagenes: imagenes.length,
      activas: imagenesActivas.length,
      logoSeleccionado: imagenLogo?.url_imagen,
      brandIcon,
    });

    // Mapear categorías si es necesario
    const categoriaMap = {
      ROPA: 'Ropa',
      CALZADO: 'Calzado',
      ACCESORIOS: 'Accesorios',
      TECNOLOGIA: 'Tecnología',
      HOGAR: 'Hogar',
      ALIMENTOS: 'Alimentos',
      BELLEZA: 'Belleza',
      DEPORTES: 'Deportes',
      JUGUETES: 'Juguetes',
      LIBROS: 'Libros',
      OTROS: 'Otros',
      GENERAL: 'General',
    };

    return {
      id: tienda.id.toString(),
      name: tienda.nombre_tienda || 'Tienda sin nombre',
      description: tienda.descripcion || 'Descripción no disponible',
      category: categoriaMap[tienda.categoria] || tienda.categoria || 'General',
      farefaImage:
        tienda.imagen_fachada || '/assets/facades/fachada_tienda_mobile.png',
      logo: logoUrl,
      brandIcon: brandIcon,
      showBrandIcon: true,
      slug:
        tienda.nombre_tienda?.toLowerCase().replace(/\s+/g, '-') ||
        `tienda-${tienda.id}`,
      isActive: tienda.activa !== false,
      rating: tienda.calificacion || 4.5,
      createdAt: tienda.fecha_creacion,
      updatedAt: tienda.fecha_creacion,
      email: tienda.email_contacto || 'contacto@tienda.com',
      phone: tienda.telefono_contacto || '',
      address: tienda.direccion || '',
      views: tienda.vistas || 0,
      followers: tienda.seguidores || 0,
      organizacionId: tienda.organizacion_id?.toString() || '',
      anfitrionId: tienda.id_propietario?.toString() || '',
    };
  } catch (error) {
    console.error(
      `❌ Error al obtener imágenes para tienda ${tienda.id}:`,
      error,
    );
    // Fallback a datos mock
    return {
      id: tienda.id.toString(),
      name: tienda.nombre_tienda || 'Tienda sin nombre',
      description: tienda.descripcion || 'Descripción no disponible',
      category: 'General',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png',
      brandIcon: '/assets/brand-icons/nike.png',
      showBrandIcon: true,
      slug:
        tienda.nombre_tienda?.toLowerCase().replace(/\s+/g, '-') ||
        `tienda-${tienda.id}`,
      isActive: tienda.activa !== false,
      rating: tienda.calificacion || 4.5,
      createdAt: tienda.fecha_creacion,
      updatedAt: tienda.fecha_creacion,
      email: tienda.email_contacto || 'contacto@tienda.com',
      phone: tienda.telefono_contacto || '',
      address: tienda.direccion || '',
      views: tienda.vistas || 0,
      followers: tienda.seguidores || 0,
      organizacionId: tienda.organizacion_id?.toString() || '',
      anfitrionId: tienda.id_propietario?.toString() || '',
    };
  }
}
