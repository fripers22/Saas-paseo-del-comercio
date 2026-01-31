/**
 * =========================================
 * API: Dashboard de Administrador
 * =========================================
 * Solo usuarios con rol 'admin' pueden acceder
 * @route GET /api/admin/dashboard
 */

import { requireAdmin } from "../_middleware/auth.js";
import { getAuth } from "@clerk/nextjs/server";

/**
 * Handler principal - solo admin puede acceder
 */
async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido'
    });
  }

  try {
    const auth = getAuth(req);

    // Aquí va tu lógica de admin dashboard
    return res.status(200).json({
      success: true,
      message: "Bienvenido al panel de administración",
      user: {
        userId: auth.userId,
      },
    });
  } catch (error) {
    console.error("❌ Error en dashboard admin:", error);
    return res.status(500).json({
      success: false,
      error: "Error del servidor",
      message: process.env.NODE_ENV === 'production' 
        ? 'Error en el servidor' 
        : error.message
    });
  }
}

// Exportar handler protegido con middleware requireAdmin
export default requireAdmin(handler);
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
