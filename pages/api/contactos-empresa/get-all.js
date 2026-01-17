/**
 * =========================================
 * API ROUTE: GET CONTACTOS EMPRESA
 * =========================================
 * 
 * Endpoint para obtener todos los contactos de la empresa
 * desde la base de datos de Supabase.
 * 
 * @route GET /api/contactos-empresa/get-all
 * @returns {Object} Lista de contactos de empresa
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import contactosEmpresaService from '../../../backend/supabase/services/contactos-empresa.service.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  console.log('\n🟢 ===== INICIO API GET CONTACTOS EMPRESA =====');
  console.log('🟢 Timestamp:', new Date().toISOString());
  console.log('🟢 Método:', req.method);
  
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
    console.log('🟢 Query params:', { limit });

    // Opciones de consulta
    const options = {
      limit: limit ? parseInt(limit, 10) : null,
    };

    console.log('🟢 Llamando a contactosEmpresaService.getAllContactosEmpresa...');
    // Obtener contactos de empresa
    const contactos = await contactosEmpresaService.getAllContactosEmpresa(options);

    console.log('✅ Contactos obtenidos:', contactos.length);
    contactos.forEach((c, idx) => {
      console.log(`  📞 Contacto ${idx + 1}:`, {
        id: c.id,
        nombre: c.nombre,
        valor: c.valor,
        urlIcono: c.urlIcono || 'NO'
      });
    });
    console.log('🟢 ===== FIN API GET CONTACTOS EMPRESA =====\n');

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      count: contactos.length,
      data: contactos,
      message: 'Contactos de empresa obtenidos exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/contactos-empresa/get-all:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener contactos de empresa',
      message: 'No fue posible consultar los contactos desde la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
