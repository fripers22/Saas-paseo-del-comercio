/**
 * =========================================
 * API ROUTE: GET REDES SOCIALES
 * =========================================
 * 
 * Endpoint para obtener todas las redes sociales de la empresa
 * desde la base de datos de Supabase.
 * 
 * @route GET /api/redes-sociales/get-all
 * @returns {Object} Lista de redes sociales
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import redesSocialesService from '../../../backend/supabase/services/redes-sociales.service.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  console.log('\n🟣 ===== INICIO API GET REDES SOCIALES =====');
  console.log('🟣 Timestamp:', new Date().toISOString());
  console.log('🟣 Método:', req.method);
  
  // Solo permitir método GET
  if (req.method !== 'GET') {
    console.log('❌ Método no permitido:', req.method);
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido',
      message: 'Solo se permite GET'
    });
  }

  try {
    // Extraer query params (opcional)
    const { limit } = req.query;
    console.log('🟣 Query params:', { limit });

    // Opciones de consulta
    const options = {
      limit: limit ? parseInt(limit, 10) : null,
    };

    console.log('🟣 Llamando a redesSocialesService.getAllRedesSociales...');
    // Obtener redes sociales
    const redesSociales = await redesSocialesService.getAllRedesSociales(options);

    console.log('✅ Redes sociales obtenidas:', redesSociales.length);
    redesSociales.forEach((r, idx) => {
      console.log(`  📱 Red Social ${idx + 1}:`, {
        id: r.id,
        nombre: r.nombre,
        linkRed: r.linkRed,
        urlIcono: r.urlIcono || 'NO'
      });
    });
    console.log('🟣 ===== FIN API GET REDES SOCIALES =====\n');

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      count: redesSociales.length,
      data: redesSociales,
      message: 'Redes sociales obtenidas exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/redes-sociales/get-all:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener redes sociales',
      message: 'No fue posible consultar las redes sociales desde la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
