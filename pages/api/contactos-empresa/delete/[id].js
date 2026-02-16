/**
 * =========================================
 * API ROUTE: DELETE CONTACTO EMPRESA
 * =========================================
 * 
 * Endpoint para eliminar un contacto de empresa.
 * 
 * @route DELETE /api/contactos-empresa/delete/[id]
 * @returns {Object} Confirmación de eliminación
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import contactosEmpresaService from '../../../../backend/supabase/services/contactos-empresa.service.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método DELETE
  if (req.method !== 'DELETE') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido',
      message: 'Solo se permite DELETE'
    });
  }

  try {
    const { id } = req.query;

    // Validar ID
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido',
        message: 'Debe proporcionar un ID válido'
      });
    }

    // Eliminar contacto
    await contactosEmpresaService.deleteContactoEmpresa(parseInt(id));

    // Respuesta exitosa
    // 🔄 Notificar al cliente que debe invalidar caché (opcional)
    res.setHeader('X-Invalidate-Cache', 'contactos');
    
    return res.status(200).json({
      success: true,
      message: 'Contacto eliminado exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/contactos-empresa/delete:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al eliminar contacto',
      message: 'No fue posible eliminar el contacto de la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
