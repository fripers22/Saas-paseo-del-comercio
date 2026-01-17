/**
 * =========================================
 * API ROUTE: GET PLAZOLETAS
 * =========================================
 * 
 * Endpoint para obtener todas las plazoletas con sus imágenes
 * desde la base de datos de Supabase.
 * 
 * @route GET /api/plazoletas/get-all
 * @returns {Object} Lista de plazoletas con imágenes
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import plazoletasService from '../../../backend/supabase/services/plazoletas.service.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  console.log('\n🔵 ===== INICIO API GET PLAZOLETAS =====');
  console.log('🔵 Timestamp:', new Date().toISOString());
  console.log('🔵 Método:', req.method);
  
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
    const { 
      tipo_ubicacion,
      include_images = 'true',
      only_active = 'true',
      summary = 'false'
    } = req.query;
    
    console.log('🔵 Query params:', { tipo_ubicacion, include_images, only_active, summary });

    // Si se solicita solo resumen
    if (summary === 'true') {
      const plazoletas = await plazoletasService.getPlazoletasSummary();
      
      return res.status(200).json({
        success: true,
        count: plazoletas.length,
        data: plazoletas,
        message: 'Resumen de plazoletas obtenido exitosamente'
      });
    }

    // Obtener plazoletas completas con imágenes
    const options = {
      includeImages: include_images === 'true',
      onlyActive: only_active === 'true',
      tipoUbicacion: tipo_ubicacion || null,
    };

    console.log('🔵 Opciones de consulta:', options);
    console.log('🔵 Llamando a plazoletasService.getPlazoletasWithImages...');
    
    const plazoletas = await plazoletasService.getPlazoletasWithImages(options);
    
    console.log('✅ Plazoletas obtenidas:', plazoletas.length);
    plazoletas.forEach((p, idx) => {
      console.log(`  📍 Plazoleta ${idx + 1}:`, {
        id: p.id,
        nombre: p.nombre,
        imagenes_count: p.imagenes?.length || 0,
        imagen_principal: p.imagen_principal ? { id: p.imagen_principal.id, url: p.imagen_principal.url_imagen } : 'NO',
        imagen_fondo: p.imagen_fondo ? { id: p.imagen_fondo.id, url: p.imagen_fondo.url_imagen } : 'NO',
        url_imagen: p.url_imagen || 'NO',
        backgroundImage: p.backgroundImage || 'NO'
      });
    });
    console.log('🔵 ===== FIN API GET PLAZOLETAS =====\n');

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      count: plazoletas.length,
      data: plazoletas,
      message: 'Plazoletas obtenidas exitosamente',
      metadata: {
        includeImages: options.includeImages,
        onlyActive: options.onlyActive,
        filteredByTipo: !!tipo_ubicacion,
      }
    });

  } catch (error) {
    console.error('❌ Error en /api/plazoletas/get-all:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener plazoletas',
      message: 'No fue posible consultar las plazoletas desde la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

