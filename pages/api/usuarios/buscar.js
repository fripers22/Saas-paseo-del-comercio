/**
 * =========================================
 * API - BUSCAR USUARIOS
 * =========================================
 * 
 * @route GET /api/usuarios/buscar?query=texto&organizacionId=123
 * 
 * Busca usuarios por nombre o email
 * Si se proporciona organizacionId, excluye:
 * - Usuarios que ya son miembros de la organización
 * - El propietario de la organización
 */

import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido'
    });
  }

  // Autenticación con Clerk
  const { userId: clerkUserId } = getAuth(req);
  if (!clerkUserId) {
    return res.status(401).json({
      success: false,
      error: 'No autorizado',
      message: 'Debe iniciar sesión para buscar usuarios'
    });
  }

  try {
    const { query = '', organizacionId } = req.query;

    // Si no hay query, devolver array vacío
    if (!query || query.trim().length < 2) {
      return res.status(200).json({
        success: true,
        data: []
      });
    }

    const searchTerm = `%${query.trim()}%`;

    // Buscar usuarios por nombre o email
    // Se buscan todos los usuarios, la validación de rol y tienda se hace al invitar
    let usuariosQuery = supabaseAdmin
      .from('usuario')
      .select('id, nombre_completo, email, roles_id')
      .or(`nombre_completo.ilike.${searchTerm},email.ilike.${searchTerm}`)
      .limit(50) // Aumentamos el límite porque luego filtraremos
      .order('nombre_completo', { ascending: true });

    const { data: usuarios, error } = await usuariosQuery;

    if (error) {
      return res.status(500).json({
        success: false,
        error: 'Error al buscar usuarios'
      });
    }

    let usuariosFiltrados = usuarios || [];

    // Si se proporciona organizacionId, filtrar usuarios que ya son miembros y el propietario
    if (organizacionId) {
      // Obtener el propietario de la organización
      const { data: organizacion, error: orgError } = await supabaseAdmin
        .from('organizacion')
        .select('anfitrion_id')
        .eq('id', organizacionId)
        .single();

      if (orgError) {
        // Si falla, continuar sin filtrar
      } else {
        const propietarioId = organizacion?.anfitrion_id;

        // Obtener IDs de usuarios que ya son miembros
        const { data: miembros, error: miembrosError } = await supabaseAdmin
          .from('miembros_organizacion')
          .select('usuario_id, estado')
          .eq('organizacion_id', organizacionId);

        if (miembrosError) {
          // Si falla, continuar sin filtrar
        } else {
          const miembrosIds = miembros?.map(m => m.usuario_id) || [];
          const miembrosRechazados = miembros?.filter(m => m.estado === 'Rechazado').map(m => m.usuario_id) || [];
          
          // Filtrar usuarios que:
          // 1. NO son el propietario
          // 2. NO están en la lista de miembros (excepto los rechazados, que sí pueden aparecer)
          usuariosFiltrados = usuariosFiltrados.filter(usuario => {
            const esPropiertario = propietarioId && usuario.id === propietarioId;
            const esMiembro = miembrosIds.includes(usuario.id);
            const esRechazado = miembrosRechazados.includes(usuario.id);
            
            // Si es rechazado, sí puede aparecer
            if (esRechazado) return true;
            
            // Si no es rechazado, aplicar filtros normales
            return !esPropiertario && !esMiembro;
          });

          // Marcar usuarios rechazados
          usuariosFiltrados = usuariosFiltrados.map(usuario => ({
            ...usuario,
            wasRejected: miembrosRechazados.includes(usuario.id)
          }));
        }
      }
    }

    // Limitar a 10 resultados finales
    const resultadosFinales = usuariosFiltrados.slice(0, 10);

    return res.status(200).json({
      success: true,
      data: resultadosFinales
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
}
