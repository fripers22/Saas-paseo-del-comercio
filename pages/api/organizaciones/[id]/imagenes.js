/**
 * =========================================
 * API ROUTE: SUBIR IMÁGENES DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para subir imágenes (logo/banner) de una organización al storage activo
 * y registrarlas en la tabla imagen_organizacion
 *
 * @route POST /api/organizaciones/[id]/imagenes
 * @param {string} id - ID numérico de la organización
 * @returns {Object} Imagen subida con su URL
 */

import { handleOrganizationImagesApiUseCase } from '../../../../src/features/organization/application/use-cases/handle-organization-images-api.use-case.js';

// Configuración para desactivar bodyParser (necesario para formidable)
export const config = {
  api: {
    bodyParser: false,
  },
};

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  try {
    const result = await handleOrganizationImagesApiUseCase(req.method, req.query, req);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/imagenes] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
