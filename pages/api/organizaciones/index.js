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
import { hasOrganizacion, getOrganizacionesByAnfitrion, validarYNormalizarRedesSociales } from '../../../backend/supabase/models/organizacion/Organizacion.model.js';
import { getCachedOrganizaciones, invalidateOrganizacionesCache } from '../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../backend/cache/imageStorageCache.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Enrutar según el método HTTP
  switch (req.method) {
    case 'GET':
      return handleGet(req, res);
    case 'POST':
      return handlePost(req, res);
    default:
      return res.status(405).json({
        success: false,
        error: 'Método no permitido',
        message: 'Solo se permiten GET y POST'
      });
  }
}

/**
 * GET - Obtener todas las organizaciones
 */
async function handleGet(req, res) {

  try {
    // Extraer query params
    const { tipo, limit = 20, anfitrion_id } = req.query;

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

    if (anfitrion_id) {
      options.anfitrion_id = anfitrion_id;
    }

    // Obtener organizaciones desde el servicio usando cache
    const { data: organizaciones, cacheStatus } = await getCachedOrganizaciones(
      () => organizacionService.getAllOrganizacionesConImagenes(options),
      options  // 🔑 Pasar filtros para cache diferenciado
    );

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
        cache: cacheStatus,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener organizaciones',
      message: 'No fue posible consultar las organizaciones desde la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * POST - Crear nueva organización
 */
async function handlePost(req, res) {
  console.log('[ORGANIZACIONES POST] Iniciando manejo de POST');
  try {
    console.log('[ORGANIZACIONES POST] Body recibido:', { 
      nombre: req.body.nombre, 
      tipo: req.body.tipo, 
      anfitrion_id: req.body.anfitrion_id,
      tiene_redes_sociales: !!req.body.organizacion_redes_sociales
    });
    const { nombre, tipo, descripcion, email_anfitrion, anfitrion_id, organizacion_redes_sociales } = req.body;

    // Validaciones básicas
    if (!nombre || !tipo || !descripcion) {
      return res.status(400).json({
        success: false,
        error: 'Datos incompletos',
        message: 'Los campos nombre, tipo y descripcion son obligatorios'
      });
    }

    // Validar que venga el anfitrion_id
    if (!anfitrion_id) {
      return res.status(400).json({
        success: false,
        error: 'Anfitrión requerido',
        message: 'Se requiere el ID del anfitrión para crear la organización'
      });
    }

    // VALIDAR QUE EL USUARIO NO TENGA YA UNA ORGANIZACIÓN
    const tieneOrganizacion = await hasOrganizacion(anfitrion_id);
    
    if (tieneOrganizacion) {
      // Obtener la organización existente para devolver sus datos
      const organizacionesExistentes = await getOrganizacionesByAnfitrion(anfitrion_id);
      
      return res.status(409).json({
        success: false,
        error: 'Organización ya existe',
        message: 'Ya tienes una organización creada. Solo puedes tener una organización por usuario.',
        data: {
          organizacion_existente: organizacionesExistentes[0]
        }
      });
    }

    // Validar tipo de organización
    const tiposValidos = ['fundacion', 'asociacion', 'cooperativa', 'empresa', 'comunidad', 'otro'];
    if (!tiposValidos.includes(tipo)) {
      return res.status(400).json({
        success: false,
        error: 'Tipo inválido',
        message: `El tipo debe ser uno de: ${tiposValidos.join(', ')}`
      });
    }

    // Validar longitud de campos
    if (nombre.length > 100) {
      return res.status(400).json({
        success: false,
        error: 'Nombre muy largo',
        message: 'El nombre no puede exceder 100 caracteres'
      });
    }

    if (tipo.length > 50) {
      return res.status(400).json({
        success: false,
        error: 'Tipo muy largo',
        message: 'El tipo no puede exceder 50 caracteres'
      });
    }

    if (descripcion.length > 500) {
      return res.status(400).json({
        success: false,
        error: 'Descripción muy larga',
        message: 'La descripción no puede exceder 500 caracteres'
      });
    }

    // Validar y normalizar redes sociales
    console.log('[ORGANIZACIONES POST] Validando redes sociales:', organizacion_redes_sociales);
    const redesSocialesValidadas = validarYNormalizarRedesSociales(organizacion_redes_sociales);
    console.log('[ORGANIZACIONES POST] Redes sociales validadas:', redesSocialesValidadas);

    // Preparar datos de la organización
    const organizacionData = {
      nombre: nombre.trim(),
      tipo: tipo.trim(),
      descripcion: descripcion.trim(),
      email_anfitrion: email_anfitrion?.trim() || null,
      anfitrion_id: anfitrion_id || null,
      organizacion_redes_sociales: redesSocialesValidadas || null
    };

    // Crear organización usando el servicio
    console.log('[ORGANIZACIONES POST] Llamando al servicio para crear organización');
    const nuevaOrganizacion = await organizacionService.crearOrganizacionCompleta(organizacionData);
    console.log('[ORGANIZACIONES POST] Organización creada exitosamente:', { id: nuevaOrganizacion?.id });

    // Invalidar cache de organizaciones después de crear
    invalidateOrganizacionesCache();

    // ✅ Invalidar cache de imágenes si se incluyen en la respuesta
    try {
      const imagesToInvalidate = [];
      if (nuevaOrganizacion?.logo_url) imagesToInvalidate.push(nuevaOrganizacion.logo_url);
      if (nuevaOrganizacion?.banner_url) imagesToInvalidate.push(nuevaOrganizacion.banner_url);
      
      if (imagesToInvalidate.length > 0) {
        invalidateImages(imagesToInvalidate);
      }
    } catch (error) {
      console.warn('[ORGANIZACIONES POST] Advertencia invalidando imágenes:', error.message);
    }

    // Respuesta exitosa
    return res.status(201).json({
      success: true,
      data: nuevaOrganizacion,
      message: 'Organización creada exitosamente',
      metadata: {
        id: nuevaOrganizacion.id,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('[ORGANIZACIONES POST] Error capturado:', {
      message: error.message,
      name: error.name,
      stack: error.stack
    });
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al crear organización',
      message: 'No fue posible crear la organización en la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
