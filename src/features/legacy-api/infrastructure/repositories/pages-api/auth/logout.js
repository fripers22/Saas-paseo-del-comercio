/**
 * =========================================
 * API: LOGOUT PERSONALIZADO
 * =========================================
 * 
 * Endpoint personalizado para logout que maneja correctamente
 * las respuestas JSON y evita el error "Unexpected token '<'"
 * 
 * @route POST /api/auth/logout
 * @author Comercio en Santander
 * @created 2026-01-25
 */

import { getAuth } from '@clerk/nextjs/server';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      error: 'Método no permitido',
      message: 'Solo se permite POST'
    });
  }

  try {
    // Verificar autenticación
    const { userId } = getAuth(req);
    
    if (!userId) {
      return res.status(200).json({ 
        success: true, 
        message: 'No hay sesión activa',
        redirect: '/'
      });
    }

    // Limpiar localStorage del cliente (se ejecutará en el frontend)
    const cleanupScript = `
      <script>
        try {
          // Limpiar localStorage específico de la app
          const keysToRemove = [
            'mock_organization',
            'mock_organization_members', 
            'mock_notifications',
            'mock_organization_images',
            'mock_current_user'
          ];
          
          keysToRemove.forEach(key => {
            localStorage.removeItem(key);
          });
          
          console.log('LocalStorage limpiado exitosamente');
        } catch (error) {
          console.error('Error limpiando localStorage:', error);
        }
      </script>
    `;

    // Devolver respuesta JSON con script de limpieza
    return res.status(200).json({
      success: true,
      message: 'Sesión cerrada exitosamente',
      redirect: '/',
      cleanupScript: cleanupScript,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error en logout:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No se pudo cerrar la sesión',
      timestamp: new Date().toISOString()
    });
  }
}