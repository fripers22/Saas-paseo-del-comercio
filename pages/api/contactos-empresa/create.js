/**
 * =========================================
 * API ROUTE: CREATE CONTACTO EMPRESA
 * =========================================
 * 
 * Endpoint para crear un nuevo contacto de empresa
 * en la base de datos de Supabase.
 * 
 * @route POST /api/contactos-empresa/create
 * @body {nombre, valor, urlIcono}
 * @returns {Object} Contacto creado
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import contactosEmpresaService from '../../../backend/supabase/services/contactos-empresa.service.js';
import { invalidateImages } from '../../../backend/cache/imageStorageCache.js';

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido',
      message: 'Solo se permite POST'
    });
  }

  try {
    const { nombre, valor, urlIcono } = req.body;

    // Validaciones básicas
    if (!nombre || !valor) {
      return res.status(400).json({
        success: false,
        error: 'Datos incompletos',
        message: 'Los campos nombre y valor son obligatorios'
      });
    }

    // Crear contacto
    const nuevoContacto = await contactosEmpresaService.createContactoEmpresa({
      nombre,
      valor,
      urlIcono: urlIcono || '📞' // Default icon si no se proporciona
    });

    if (isHttpUrl(urlIcono)) {
      try {
        invalidateImages([urlIcono]);
      } catch (cacheError) {
        console.warn('[CONTACTOS CREATE] Advertencia invalidando cache de imagen:', cacheError.message);
      }
    }

    // Respuesta exitosa
    // 🔄 Notificar al cliente que debe invalidar caché (opcional)
    res.setHeader('X-Invalidate-Cache', 'contactos');
    
    return res.status(201).json({
      success: true,
      data: nuevoContacto,
      message: 'Contacto de empresa creado exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/contactos-empresa/create:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al crear contacto de empresa',
      message: 'No fue posible crear el contacto en la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
