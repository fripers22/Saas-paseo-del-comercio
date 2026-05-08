/**
 * Vincula el usuario actual de Clerk con sus tiendas en Supabase
 * Si el usuario no existe, lo crea
 */

import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    console.log(`\nðŸ”— VINCULACIÃ“N DE USUARIO Y TIENDA`);
    console.log(`â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”`);
    console.log(`Clerk ID: ${clerkId}`);

    // 1. Verificar si el usuario existe
    console.log(`\n1ï¸âƒ£ Buscando usuario...`);
    const { data: usuarioExistente, error: errorUsuario } = await supabaseAdmin
      .from('usuario')
      .select('id, nombre_completo, email')
      .eq('clerk_user_id', clerkId)
      .maybeSingle();

    if (errorUsuario) {
      console.error('âŒ Error buscando usuario:', errorUsuario);
      return res.status(500).json({ success: false, error: errorUsuario.message });
    }

    let usuarioId;
    
    if (usuarioExistente) {
      console.log(`âœ… Usuario existe: ID ${usuarioExistente.id} - ${usuarioExistente.nombre_completo}`);
      usuarioId = usuarioExistente.id;
    } else {
      console.log(`âŒ Usuario NO existe - CREANDO...`);
      
      // Crear nuevo usuario con los campos correctos
      const { data: nuevoUsuario, error: errorCrear } = await supabaseAdmin
        .from('usuario')
        .insert([{
          clerk_user_id: clerkId,
          nombre_completo: 'Usuario Nuevo',
          email: `${clerkId}@paseo.local`,
          telefono: '',
          perfil_publico: true,
          estado_usuario: 'activo'
        }])
        .select()
        .single();

      if (errorCrear) {
        console.error('âŒ Error al crear usuario:', errorCrear);
        return res.status(500).json({
          success: false,
          error: 'Error al crear usuario',
          details: errorCrear.message
        });
      }

      usuarioId = nuevoUsuario.id;
      console.log(`âœ… Usuario creado: ID ${usuarioId} - ${nuevoUsuario.nombre_completo}`);
    }

    // 2. Verificar acceso a tabla tienda
    console.log(`\n2ï¸âƒ£ Verificando acceso a tabla tienda...`);
    const { data: tiendas, error: errorTiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda, id_propietario')
      .limit(3);

    if (errorTiendas) {
      console.error('âŒ Error accediendo a tienda:', errorTiendas);
      return res.status(500).json({
        success: false,
        error: 'Error accediendo a tienda',
        details: errorTiendas.message
      });
    }

    console.log(`âœ… Acceso a tienda OK. Tiendas en BD: ${tiendas?.length || 0}`);

    // 3. Obtener tienda 73 ESPECÃFICAMENTE
    console.log(`\n3ï¸âƒ£ Buscando tienda 73...`);
    const { data: tienda73, error: errorTienda } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda, id_propietario')
      .eq('id', 73)
      .single();

    if (errorTienda) {
      console.error('âŒ Error en bÃºsqueda de tienda 73:', errorTienda.message);
      
      // Intentar obtener todas las tiendas para diagnosticar
      const { data: allTiendas } = await supabaseAdmin
        .from('tienda')
        .select('id, nombre_tienda');

      return res.status(500).json({
        success: false,
        error: 'Tienda 73 no encontrada',
        detalle: errorTienda.message,
        tiendas_disponibles: allTiendas || []
      });
    }

    console.log(`âœ… Tienda 73 encontrada: ${tienda73.nombre_tienda}`);
    console.log(`   Propietario actual: ${tienda73.id_propietario}`);

    // 4. Asignar la tienda al usuario actual
    console.log(`\n4ï¸âƒ£ Asignando tienda 73 al usuario ${usuarioId}...`);
    const { error: errorActualizar } = await supabaseAdmin
      .from('tienda')
      .update({ id_propietario: usuarioId })
      .eq('id', 73);

    if (errorActualizar) {
      console.error('âŒ Error al actualizar tienda:', errorActualizar);
      return res.status(500).json({
        success: false,
        error: 'Error al asignar tienda',
        details: errorActualizar.message
      });
    }

    console.log(`âœ… Tienda 73 asignada al usuario ${usuarioId}`);
    console.log(`â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”\n`);

    return res.status(200).json({
      success: true,
      mensaje: 'VinculaciÃ³n completada exitosamente',
      resultado: {
        usuario: {
          id: usuarioId,
          clerk_id: clerkId,
          creado: !usuarioExistente
        },
        tienda: {
          id: 73,
          nombre: tienda73.nombre_tienda,
          propietario_anterior: tienda73.id_propietario,
          propietario_nuevo: usuarioId
        },
        proximos_pasos: [
          '1. Recarga el dashboard',
          '2. Navega a http://localhost:3000/tienda/73',
          '3. DeberÃ­as ver: 16 visualizaciones, 4 contactos WhatsApp'
        ]
      }
    });

  } catch (error) {
    console.error('âŒ Error general:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message,
      details: undefined
    });
  }
}

