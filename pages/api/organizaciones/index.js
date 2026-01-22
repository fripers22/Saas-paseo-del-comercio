/**
 * =========================================
 * API ROUTE: GET TODAS LAS ORGANIZACIONES
 * =========================================
 *
 * Endpoint para obtener todas las organizaciones con sus imágenes
 * desde la base de datos de Supabase.
 *
 * @route GET /api/organizaciones
 * @param {string} tipo - Filtrar por tipo de organización (opcional)
 * @param {number} limit - Límite de resultados (opcional, default: 20)
 * @returns {Object} Lista de organizaciones en formato frontend
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import organizacionService from '../../../backend/supabase/services/organizacion/organizacion.service.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método GET
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido',
      message: 'Solo se permite GET'
    });
  }

  try {
    // Extraer query params
    const { tipo, limit = 20 } = req.query;

    // Validar parámetros
    const limitNumber = parseInt(limit, 10);
    if (isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      return res.status(400).json({
        success: false,
        error: 'Parámetro inválido',
        message: 'El parámetro limit debe ser un número entre 1 y 100'
      });
    }

    // Tipos válidos de organización
    const tiposValidos = ['fundacion', 'asociacion', 'cooperativa', 'empresa', 'comunidad', 'otro'];
    if (tipo && !tiposValidos.includes(tipo)) {
      return res.status(400).json({
        success: false,
        error: 'Tipo inválido',
        message: `El tipo debe ser uno de: ${tiposValidos.join(', ')}`
      });
    }

    // Opciones para el servicio
    const options = {
      limit: limitNumber
    };

    if (tipo) {
      options.tipo = tipo;
    }

    // Obtener organizaciones desde el servicio
    const organizaciones = await organizacionService.getAllOrganizacionesConImagenes(options);

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      count: organizaciones.length,
      data: organizaciones,
      message: 'Organizaciones obtenidas exitosamente',
      metadata: {
        total: organizaciones.length,
        filteredByTipo: !!tipo,
        limit: limitNumber,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Error en /api/organizaciones:', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener organizaciones',
      message: 'No fue posible consultar las organizaciones desde la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
