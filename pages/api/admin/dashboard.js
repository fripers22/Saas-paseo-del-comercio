/**
 * =========================================
 * API EJEMPLO: RUTA PROTEGIDA SOLO PARA ADMINS
 * =========================================
 * 
 * Este es un ejemplo de cómo proteger rutas API usando el middleware
 * Solo usuarios con rol 'admin' pueden acceder
 * 
 * @route GET /api/admin/dashboard
 */

import { withRole } from '../../../middleware/auth';

/**
 * Handler principal - solo ejecuta si el usuario es admin
 */
async function handler(req, res) {
  // req.user y req.userRole ya están disponibles gracias al middleware
  
  try {
    // Aquí va tu lógica de admin
    return res.status(200).json({
      success: true,
      message: 'Bienvenido al panel de administración',
      user: {
        id: req.user.id,
        nombre: req.user.nombre_completo,
        email: req.user.email,
        rol: req.userRole
      },
      data: {
        // Tus datos de admin aquí
        stats: {
          totalUsuarios: 150,
          totalTiendas: 45,
          totalProductos: 1200
        }
      }
    });

  } catch (error) {
    console.error('❌ Error en admin dashboard:', error);
    return res.status(500).json({ 
      error: 'Error del servidor',
      message: error.message
    });
  }
}

// Exportar handler protegido - solo admins pueden acceder
export default withRole(handler, 'admin');
