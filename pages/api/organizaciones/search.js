/**
 * =========================================
 * API ROUTE: BUSCAR ORGANIZACIONES
 * =========================================
 *
 * Endpoint para buscar organizaciones por término
 * desde la base de datos de Supabase.
 *
 * @route GET /api/organizaciones/search
 * @param {string} q - Término de búsqueda (mínimo 2 caracteres)
 * @param {string} tipo - Filtrar por tipo de organización (opcional)
 * @param {number} limit - Límite de resultados (opcional, default: 10)
 * @returns {Object} Lista de organizaciones que coinciden con la búsqueda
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
    const { q, tipo, limit = 10 } = req.query;

    // Validar término de búsqueda
    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Término de búsqueda inválido',
        message: 'El término de búsqueda (q) debe tener al menos 2 caracteres'
      });
    }

    // Validar límite
    const limitNumber = parseInt(limit, 10);
    if (isNaN(limitNumber) || limitNumber < 1 || limitNumber > 50) {
      return res.status(400).json({
        success: false,
        error: 'Parámetro inválido',
        message: 'El parámetro limit debe ser un número entre 1 y 50'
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

    // Buscar organizaciones
    const resultados = await organizacionService.buscarOrganizaciones(q.trim());

    // Filtrar por tipo si se especificó
    let resultadosFiltrados = resultados;
    if (tipo) {
      resultadosFiltrados = resultados.filter(org =>
        org.metadata && org.metadata.tipo === tipo
      );
    }

    // Limitar resultados
    const resultadosLimitados = resultadosFiltrados.slice(0, limitNumber);

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      count: resultadosLimitados.length,
      totalMatches: resultadosFiltrados.length,
      data: resultadosLimitados,
      message: 'Búsqueda completada exitosamente',
      metadata: {
        searchTerm: q.trim(),
        tipoFiltrado: tipo || null,
        limit: limitNumber,
        hasMore: resultadosFiltrados.length > limitNumber,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Error en /api/organizaciones/search:', error);

    // Manejar diferentes tipos de errores
    let statusCode = 500;
    let errorMessage = 'Error al buscar organizaciones';

    if (error.message.includes('inválido')) {
      statusCode = 400;
      errorMessage = error.message;
    }

    return res.status(statusCode).json({
      success: false,
      error: error.message || 'Error desconocido',
      message: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
