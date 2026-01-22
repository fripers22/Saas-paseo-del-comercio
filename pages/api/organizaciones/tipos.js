/**
 * =========================================
 * API ROUTE: GET TIPOS DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para obtener los tipos de organización disponibles
 * desde el enum de la base de datos.
 *
 * @route GET /api/organizaciones/tipos
 * @returns {Object} Lista de tipos con su clave y etiqueta
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import { TIPO_ORGANIZACION } from '../../../backend/supabase/models/organizacion/Organizacion.model.js';

/**
 * Mapeo de tipos a etiquetas legibles en español
 */
const TIPO_LABELS = {
  'fundacion': 'Fundación',
  'asociasion': 'Asociación',
  cooperativa: 'Cooperativa',
  empresa: 'Empresa',
  comunidad: 'Comunidad',
  otro: 'Otro'
};

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido',
      message: 'Solo se permite GET'
    });
  }

  try {
    // Convertir el enum a un array de opciones
    const tipos = Object.entries(TIPO_ORGANIZACION).map(([key, value]) => ({
      value: value,
      label: TIPO_LABELS[value] || value,
      key: key
    }));

    return res.status(200).json({
      success: true,
      data: tipos,
      count: tipos.length,
      message: 'Tipos de organización obtenidos exitosamente'
    });

  } catch (error) {
    console.error('❌ Error al obtener tipos de organización:', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener tipos',
      message: 'No fue posible obtener los tipos de organización',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
