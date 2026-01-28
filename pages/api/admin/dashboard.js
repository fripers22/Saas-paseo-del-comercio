/**
 * =========================================
 * API EJEMPLO: RUTA PROTEGIDA SOLO PARA ADMINS
 * =========================================
 *
 * Este es un ejemplo de cómo proteger rutas API usando Clerk
 * Solo usuarios con rol 'admin' pueden acceder
 *
 * @route GET /api/admin/dashboard
 */

import { getAuth } from "@clerk/nextjs/server";

/**
 * Verificar si el usuario tiene rol de admin
 * @param {Object} authData - Datos de autenticación de Clerk
 * @returns {boolean} true si es admin
 */
async function isAdmin(authData) {
  if (!authData.userId) {
    return false;
  }

  try {
    // Aquí deberías implementar la lógica para verificar el rol del usuario
    // Por ejemplo, consultar la base de datos para obtener el rol del usuario
    // Por ahora, devolvemos true para propósitos de ejemplo
    // En producción, deberías verificar contra tu base de datos

    // Ejemplo de implementación:
    // const { data: usuario } = await supabase
    //   .from('usuario')
    //   .select('rol')
    //   .eq('clerk_user_id', authData.userId)
    //   .single();
    //
    // return usuario?.rol === 'admin';

    return true; // Temporal: permitir acceso para testing
  } catch (error) {
    console.error("❌ Error verificando rol de admin:", error);
    return false;
  }
}

/**
 * Middleware para verificar rol de admin
 * @param {Function} handler - Handler de la API
 * @returns {Function} Handler protegido
 */
export function withRole(handler, requiredRole = "admin") {
  return async (req, res) => {
    try {
      // Obtener autenticación de Clerk
      const auth = getAuth(req);

      // Verificar si el usuario está autenticado
      if (!auth.userId) {
        return res.status(401).json({
          error: "No autenticado",
          message: "Debes iniciar sesión para acceder a esta ruta",
        });
      }

      // Verificar rol (en este caso solo admin)
      if (requiredRole === "admin") {
        const hasAdminRole = await isAdmin(auth);
        if (!hasAdminRole) {
          return res.status(403).json({
            error: "Acceso denegado",
            message: "No tienes permisos de administrador",
          });
        }
      }

      // Ejecutar el handler original
      return await handler(req, res);
    } catch (error) {
      console.error("❌ Error en middleware withRole:", error);
      return res.status(500).json({
        error: "Error del servidor",
        message: error.message,
      });
    }
  };
}

/**
 * Handler principal - solo ejecuta si el usuario es admin
 */
async function handler(req, res) {
  try {
    // Obtener autenticación para mostrar información del usuario
    const auth = getAuth(req);

    // Aquí va tu lógica de admin
    return res.status(200).json({
      success: true,
      message: "Bienvenido al panel de administración",
      user: {
        id: auth.userId,
        // Nota: Para obtener más información del usuario, necesitarías
        // consultar la base de datos usando el clerk_user_id
      },
      data: {
        // Tus datos de admin aquí
        stats: {
          totalUsuarios: 150,
          totalTiendas: 45,
          totalProductos: 1200,
        },
      },
    });
  } catch (error) {
    console.error("❌ Error en admin dashboard:", error);
    return res.status(500).json({
      error: "Error del servidor",
      message: error.message,
    });
  }
}

// Exportar handler protegido - solo admins pueden acceder
export default withRole(handler, "admin");
